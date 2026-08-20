import { NextRequest, NextResponse } from "next/server";
import type Groq from "groq-sdk";
import { getGroqClient, VISION_MODEL } from "@/lib/groq";
import { searchBooks } from "@/lib/books-api";
import { Book, ScanCandidate } from "@/lib/types";
import {
  LIMITS,
  checkRateLimit,
  rateLimitedResponse,
  withRateLimitHeaders,
  isBodyTooLarge,
} from "@/lib/rate-limit";

const TOOL: Groq.Chat.Completions.ChatCompletionTool = {
  type: "function",
  function: {
    name: "return_candidates",
    description: "Return the most likely book matches visible in the photo, grounded only in what's actually legible.",
    parameters: {
      type: "object",
      properties: {
        candidates: {
          type: "array",
          items: {
            type: "object",
            properties: {
              title: { type: "string" },
              author: { type: "string" },
              isbn: {
                type: "string",
                description:
                  "ISBN-10 or ISBN-13 ONLY if clearly printed and legible on the cover, spine, or back. Omit entirely otherwise — never guess or reconstruct one.",
              },
              edition_info: {
                type: "string",
                description: "Publisher, edition, or translation info if visible (e.g. 'Penguin Classics, 2019 edition'), otherwise omit.",
              },
              confidence: { type: "string", enum: ["high", "medium", "low"] },
            },
            required: ["title", "confidence"],
          },
          description: "Up to 4 candidates, most likely first",
        },
        not_a_book: {
          type: "boolean",
          description: "True if the image doesn't appear to show a book at all",
        },
        too_unclear: {
          type: "boolean",
          description: "True if a book is visible but the image is too blurry/dark/angled to read enough to identify it",
        },
      },
      required: ["candidates"],
    },
  },
};

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const SUPPORTED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface CandidatesArgs {
  candidates: {
    title: string;
    author?: string;
    isbn?: string;
    edition_info?: string;
    confidence: "high" | "medium" | "low";
  }[];
  not_a_book?: boolean;
  too_unclear?: boolean;
}

/**
 * Resolves an identified candidate against the real book catalog, strongest
 * identifier first: ISBN (exact edition) → title+author → title alone.
 * Never trusts the AI's title/author as final — only what the book API confirms.
 */
async function resolveCandidate(candidate: CandidatesArgs["candidates"][number]): Promise<Book | null> {
  const attempts: string[] = [];
  if (candidate.isbn) {
    const cleaned = candidate.isbn.replace(/[^0-9Xx]/g, "");
    if (cleaned.length === 10 || cleaned.length === 13) attempts.push(`isbn:${cleaned}`);
  }
  if (candidate.author) attempts.push(`${candidate.title} ${candidate.author}`);
  attempts.push(candidate.title);

  for (const query of attempts) {
    try {
      const results = await searchBooks({ query, maxResults: 1 });
      if (results[0]) return results[0];
    } catch {
      // try the next, weaker identifier
    }
  }
  return null;
}

export async function POST(request: NextRequest) {
  const rate = checkRateLimit(request, LIMITS.aiScan);
  if (!rate.ok) {
    return rateLimitedResponse(rate, "That's a lot of covers at once — give it a moment and try again.");
  }

  // The existing size check ran only after request.json() had already buffered
  // and parsed the whole payload, so an oversized image was paid for in memory
  // before being rejected. This turns it away at the header.
  if (isBodyTooLarge(request, MAX_IMAGE_BYTES * 1.4)) {
    return NextResponse.json({ error: "Image is too large. Please use a smaller photo." }, { status: 413 });
  }

  let client;
  try {
    client = getGroqClient();
  } catch {
    return NextResponse.json(
      { error: "AI features aren't configured yet. Set GROQ_API_KEY in .env.local." },
      { status: 503 }
    );
  }

  let body: { imageBase64?: unknown; mimeType?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed request body" }, { status: 400 });
  }
  const { imageBase64, mimeType } = body as { imageBase64?: string; mimeType?: string };

  if (typeof imageBase64 !== "string" || typeof mimeType !== "string" || !imageBase64) {
    return NextResponse.json({ error: "Missing image" }, { status: 400 });
  }
  // Anything that isn't base64 can only be junk by the time it reaches the
  // vision model, so reject it here rather than paying for the round trip.
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(imageBase64)) {
    return NextResponse.json({ error: "Malformed image data." }, { status: 400 });
  }
  if (imageBase64.length * 0.75 > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "Image is too large. Please use a smaller photo." }, { status: 413 });
  }
  if (!SUPPORTED_MIME_TYPES.includes(mimeType)) {
    return NextResponse.json({ error: "Unsupported image format." }, { status: 400 });
  }

  try {
    const completion = await client.chat.completions.create({
      model: VISION_MODEL,
      tools: [TOOL],
      tool_choice: { type: "function", function: { name: "return_candidates" } },
      max_completion_tokens: 800,
      // Qwen3 is a reasoning model — 'none' disables chain-of-thought so it
      // goes straight to the structured tool call instead of risking a
      // truncated/unparsed response, same failure mode as the chat route.
      reasoning_effort: "none",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "This photo shows a book — possibly the full cover, a partial or angled view, the spine, or the book held in someone's hand or resting on a surface. Identify it: title, author, and ISBN or edition/publisher info ONLY if actually legible in the image — never invent or guess an ISBN. List up to 4 plausible candidates ordered by confidence, in case the exact wording or edition is ambiguous. If the image doesn't show a book at all, set not_a_book to true. If a book is visible but too blurry, dark, or angled to read enough to identify it, set too_unclear to true instead of guessing.",
            },
            { type: "image_url", image_url: { url: `data:${mimeType};base64,${imageBase64}` } },
          ],
        },
      ],
    });

    const toolCall = completion.choices[0]?.message?.tool_calls?.[0];
    const input: CandidatesArgs | undefined = toolCall
      ? (JSON.parse(toolCall.function.arguments) as CandidatesArgs)
      : undefined;

    if (!input || input.not_a_book || input.too_unclear || input.candidates.length === 0) {
      return NextResponse.json({ candidates: [], notABook: true });
    }

    const resolved: ScanCandidate[] = [];
    const seen = new Set<string>();

    for (const candidate of input.candidates.slice(0, 4)) {
      const match = await resolveCandidate(candidate);
      if (match && !seen.has(match.id)) {
        seen.add(match.id);
        resolved.push({ book: match, confidence: candidate.confidence, matchedOn: candidate.title });
      }
    }

    return withRateLimitHeaders(NextResponse.json({ candidates: resolved, notABook: false }), rate);
  } catch (err) {
    console.error("AI scan error:", err);
    const message = err instanceof Error ? err.message : "";
    const rateLimited = /429|quota|rate.?limit/i.test(message);
    return NextResponse.json(
      {
        error: rateLimited
          ? "The AI scanner hit its free usage limit for now — please try again in a bit."
          : "Couldn't analyze that image. Please try again.",
      },
      { status: rateLimited ? 429 : 502 }
    );
  }
}
