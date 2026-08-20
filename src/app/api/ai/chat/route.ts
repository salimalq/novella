import { NextRequest, NextResponse } from "next/server";
import type Groq from "groq-sdk";
import { getGroqClient, CHAT_MODEL } from "@/lib/groq";
import { searchBooks } from "@/lib/books-api";
import { Book } from "@/lib/types";
import {
  LIMITS,
  checkRateLimit,
  rateLimitedResponse,
  withRateLimitHeaders,
  isBodyTooLarge,
} from "@/lib/rate-limit";

const SYSTEM_PROMPT = `You are the AI reading companion for Novella, a book discovery website. You help readers find their next book.

Rules:
- You have a "search_books" tool that queries a real, live book catalog. Use it whenever you need book data — to find books matching a description, mood, genre, or theme, or to find books similar to a title the user mentions.
- NEVER invent book titles, authors, or details. Only reference books that were returned by search_books in this conversation.
- You may call search_books more than once (e.g. to look up a book the user mentioned, then to find similar ones).
- Keep replies conversational, warm, and concise (2-4 short paragraphs max). Always explain WHY a book fits what the user asked for.
- If search_books returns nothing useful, tell the user honestly and suggest they try different terms.
- Write ONLY your natural-language reply — never mention function/tool names, never write JSON, and never add bracketed meta-notes like "[Presenting recommendation]". Book cards for whatever you recommend are handled automatically after your reply, so just write the reply itself.`;

const TOOLS: Groq.Chat.Completions.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "search_books",
      description:
        "Search the live book catalog by title, author, genre/subject, or descriptive keywords (mood, theme, plot elements). Returns real books with ids you can reference.",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "Search terms: a title, author, genre, or descriptive keywords",
          },
          max_results: {
            type: "number",
            description: "Number of results to return (default 8, max 15)",
          },
        },
        required: ["query"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "present_recommendations",
      description:
        "Display book cards for the books you're recommending/referencing in your current reply. Only use ids returned by search_books earlier in this conversation. Call at most once per turn.",
      parameters: {
        type: "object",
        properties: {
          book_ids: {
            type: "array",
            items: { type: "string" },
            description: "Book ids, in order of relevance to your reply",
          },
        },
        required: ["book_ids"],
      },
    },
  },
];

interface IncomingMessage {
  role: "user" | "assistant";
  text: string;
}

/*
 * Every one of these caps exists because the request body is turned into
 * tokens we pay for. Unbounded, a single POST carrying ten thousand messages
 * becomes an unbounded bill — and this endpoint can spend up to six Groq
 * completions per call, so it is the most expensive thing on the site to
 * leave open.
 */
const MAX_BODY_BYTES = 256 * 1024;
const MAX_MESSAGES = 40;
const MAX_MESSAGE_CHARS = 4_000;
const MAX_TOTAL_CHARS = 24_000;
const MAX_LIBRARY_ENTRIES = 50;
const MAX_LIBRARY_FIELD_CHARS = 300;

/** Trims a caller-supplied string to a sane length, or drops it entirely. */
function cleanString(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

type ValidationError = { error: string; status: number };

/**
 * Accepts only what the chat UI actually sends. Anything else is rejected
 * rather than coerced — a malformed history is a bug or an attack, and
 * neither is worth forwarding to a paid API.
 */
function parseHistory(raw: unknown): IncomingMessage[] | ValidationError {
  if (!Array.isArray(raw) || raw.length === 0) {
    return { error: "No messages provided", status: 400 };
  }
  if (raw.length > MAX_MESSAGES) {
    return { error: "That conversation is too long. Start a new one to continue.", status: 413 };
  }

  const messages: IncomingMessage[] = [];
  let totalChars = 0;

  for (const entry of raw) {
    if (!entry || typeof entry !== "object") {
      return { error: "Malformed message in history", status: 400 };
    }
    const { role, text } = entry as { role?: unknown; text?: unknown };
    if (role !== "user" && role !== "assistant") {
      return { error: "Malformed message in history", status: 400 };
    }
    // Rejected rather than truncated: quietly clipping someone's question and
    // answering the first 4,000 characters is worse than telling them it was
    // too long. Cost is bounded either way.
    if (typeof text === "string" && text.trim().length > MAX_MESSAGE_CHARS) {
      return { error: "That message is too long. Try asking something shorter.", status: 413 };
    }
    const cleaned = cleanString(text, MAX_MESSAGE_CHARS);
    if (cleaned === null) continue;

    totalChars += cleaned.length;
    if (totalChars > MAX_TOTAL_CHARS) {
      return { error: "That conversation is too long. Start a new one to continue.", status: 413 };
    }
    messages.push({ role, text: cleaned });
  }

  if (messages.length === 0) {
    return { error: "No messages provided", status: 400 };
  }
  return messages;
}

/** The library is context, not instructions — take titles and authors only. */
function parseLibrarySide(raw: unknown): LibrarySummaryBook[] {
  if (!Array.isArray(raw)) return [];
  const out: LibrarySummaryBook[] = [];
  for (const entry of raw.slice(0, MAX_LIBRARY_ENTRIES)) {
    if (!entry || typeof entry !== "object") continue;
    const { title, authors } = entry as { title?: unknown; authors?: unknown };
    const cleanTitle = cleanString(title, MAX_LIBRARY_FIELD_CHARS);
    if (!cleanTitle) continue;
    const cleanAuthors = Array.isArray(authors)
      ? authors
          .slice(0, 5)
          .map((a) => cleanString(a, MAX_LIBRARY_FIELD_CHARS))
          .filter((a): a is string => a !== null)
      : [];
    out.push({ title: cleanTitle, authors: cleanAuthors });
  }
  return out;
}

interface LibrarySummaryBook {
  title: string;
  authors: string[];
}

function buildLibrarySystemNote(library?: {
  myBooks?: LibrarySummaryBook[];
  wantToRead?: LibrarySummaryBook[];
}): string {
  if (!library) return "";
  const format = (books: LibrarySummaryBook[] | undefined) =>
    (books ?? [])
      .slice(0, 15)
      .map((b) => `${b.title} by ${b.authors.join(", ")}`)
      .join("; ");

  const myBooks = format(library.myBooks);
  const wantToRead = format(library.wantToRead);
  if (!myBooks && !wantToRead) return "";

  return `\n\nThe signed-in user has shared their reading list for context (titles/authors only):\n${
    myBooks ? `Books they already have: ${myBooks}\n` : ""
  }${wantToRead ? `Books on their want-to-read list: ${wantToRead}\n` : ""}Use this when it's relevant (e.g. "what should I read next", avoiding repeats, noticing patterns), but don't mention this list exists unless it helps answer the question.`;
}

export async function POST(request: NextRequest) {
  // Checked before anything else: an unconfigured key or a huge body should
  // not cost a rate-limit slot, and a limited caller should not reach Groq.
  const rate = checkRateLimit(request, LIMITS.aiChat);
  if (!rate.ok) {
    return rateLimitedResponse(
      rate,
      "You're sending messages faster than the librarian can read. Try again shortly."
    );
  }

  if (isBodyTooLarge(request, MAX_BODY_BYTES)) {
    return NextResponse.json({ error: "That request is too large." }, { status: 413 });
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

  let body: { messages?: unknown; library?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed request body" }, { status: 400 });
  }

  const parsed = parseHistory(body.messages);
  if (!Array.isArray(parsed)) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  }
  const history = parsed;

  const rawLibrary = (body.library ?? {}) as { myBooks?: unknown; wantToRead?: unknown };
  const myBooks = parseLibrarySide(rawLibrary.myBooks);
  const wantToRead = parseLibrarySide(rawLibrary.wantToRead);
  const librarySystemNote =
    myBooks.length || wantToRead.length ? buildLibrarySystemNote({ myBooks, wantToRead }) : "";

  const messages: Groq.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: "system", content: SYSTEM_PROMPT + librarySystemNote },
    ...history.map((m) => ({ role: m.role, content: m.text }) as Groq.Chat.Completions.ChatCompletionMessageParam),
  ];

  const bookCache = new Map<string, Book>();
  let finalText = "";
  let recommendedIds: string[] = [];

  try {
    for (let turn = 0; turn < 4; turn++) {
      const completion = await client.chat.completions.create({
        model: CHAT_MODEL,
        messages,
        tools: TOOLS,
        max_completion_tokens: 1024,
        // gpt-oss is a reasoning model — without these, its internal chain-of-
        // thought can eat the token budget before it ever emits the tool call,
        // which Groq then fails to parse (seen live: output_parse_failed).
        reasoning_effort: "low",
        include_reasoning: false,
      });

      const message = completion.choices[0]?.message;
      if (!message) break;

      if (message.content) finalText = message.content.trim();

      const toolCalls = message.tool_calls ?? [];
      const presentCall = toolCalls.find((c) => c.function.name === "present_recommendations");
      if (presentCall) {
        try {
          const args = JSON.parse(presentCall.function.arguments) as { book_ids?: unknown };
          if (Array.isArray(args.book_ids)) recommendedIds = args.book_ids as string[];
        } catch {
          // ignore malformed arguments
        }
      }

      const searchCalls = toolCalls.filter((c) => c.function.name === "search_books");
      if (toolCalls.length === 0) break;

      messages.push({ role: "assistant", content: message.content, tool_calls: toolCalls });

      if (searchCalls.length === 0) {
        // Only present_recommendations was called — acknowledge and stop; no
        // need for another round trip since there's nothing left to search.
        for (const call of toolCalls) {
          messages.push({ role: "tool", tool_call_id: call.id, content: "ok" });
        }
        break;
      }

      for (const call of toolCalls) {
        if (call.function.name === "search_books") {
          try {
            const args = JSON.parse(call.function.arguments) as { query: string; max_results?: number };
            const results = await searchBooks({
              query: args.query,
              maxResults: Math.min(args.max_results ?? 8, 15),
            });
            results.forEach((b) => bookCache.set(b.id, b));
            messages.push({
              role: "tool",
              tool_call_id: call.id,
              content: JSON.stringify(
                results.map((b) => ({
                  id: b.id,
                  title: b.title,
                  authors: b.authors,
                  categories: b.categories,
                  averageRating: b.averageRating,
                  publishedDate: b.publishedDate,
                }))
              ),
            });
          } catch {
            messages.push({
              role: "tool",
              tool_call_id: call.id,
              content: "Search failed. Try a different query.",
            });
          }
        } else if (call.function.name === "present_recommendations") {
          messages.push({ role: "tool", tool_call_id: call.id, content: "ok" });
        }
      }
    }
    // Occasionally the model spends all its turns calling search_books and
    // exits the loop without ever writing a reply. If we still found books,
    // give it one more plain-text turn to actually answer with them instead
    // of surfacing an empty "couldn't answer" response.
    if (!finalText && bookCache.size > 0) {
      finalText = await wrapUpWithFoundBooks(client, messages, bookCache);
    }

    // gpt-oss doesn't reliably combine a text reply with a tool call in the
    // same turn — it sometimes writes the recommendation JSON as plain text
    // instead of a real tool call. Rather than regex-scrape that, force one
    // guaranteed follow-up call when we clearly have books to show but no
    // structured ids for them yet.
    if (finalText && bookCache.size > 0 && recommendedIds.length === 0) {
      recommendedIds = await forcePresentRecommendations(client, messages, finalText);
    }
  } catch (err) {
    console.error("AI chat error:", err);
    const message = err instanceof Error ? err.message : "";
    const rateLimited = /429|quota|rate.?limit/i.test(message);
    return NextResponse.json(
      {
        error: rateLimited
          ? "The AI assistant hit its free usage limit for now — please try again in a bit."
          : "The AI assistant hit an error. Please try again.",
      },
      { status: rateLimited ? 429 : 502 }
    );
  }

  const books = recommendedIds.map((id) => bookCache.get(id)).filter((b): b is Book => Boolean(b));

  return withRateLimitHeaders(
    NextResponse.json({
      reply:
        sanitizeReply(finalText) ||
        "I couldn't come up with a good answer for that — could you rephrase?",
      books,
    }),
    rate
  );
}

const PRESENT_RECOMMENDATIONS_TOOL = TOOLS[1];

async function wrapUpWithFoundBooks(
  client: Groq,
  messages: Groq.Chat.Completions.ChatCompletionMessageParam[],
  bookCache: Map<string, Book>
): Promise<string> {
  const found = Array.from(bookCache.values())
    .slice(0, 6)
    .map((b) => `${b.title} by ${b.authors.join(", ")}`)
    .join("; ");
  try {
    const completion = await client.chat.completions.create({
      model: CHAT_MODEL,
      messages: [
        ...messages,
        {
          role: "user",
          content: `Based on what you found (${found}), answer the original question now — pick 1-3 that best fit and briefly explain why. Don't search again.`,
        },
      ],
      max_completion_tokens: 400,
      reasoning_effort: "low",
      include_reasoning: false,
    });
    return completion.choices[0]?.message?.content?.trim() ?? "";
  } catch (err) {
    console.error("wrap-up completion failed:", err);
    return "";
  }
}

async function forcePresentRecommendations(
  client: Groq,
  messages: Groq.Chat.Completions.ChatCompletionMessageParam[],
  finalText: string
): Promise<string[]> {
  try {
    const completion = await client.chat.completions.create({
      model: CHAT_MODEL,
      messages: [
        ...messages,
        { role: "assistant", content: finalText },
        { role: "user", content: "Now call present_recommendations with the ids of the books named above." },
      ],
      tools: [PRESENT_RECOMMENDATIONS_TOOL],
      tool_choice: { type: "function", function: { name: "present_recommendations" } },
      max_completion_tokens: 200,
      reasoning_effort: "low",
      include_reasoning: false,
    });
    const call = completion.choices[0]?.message?.tool_calls?.[0];
    if (!call) return [];
    const args = JSON.parse(call.function.arguments) as { book_ids?: unknown };
    return Array.isArray(args.book_ids) ? (args.book_ids as string[]) : [];
  } catch (err) {
    console.error("present_recommendations follow-up failed:", err);
    return [];
  }
}

/**
 * Strips leaked tool-call artifacts some models write as plain text instead
 * of a real tool call — seen both as trailing JSON (`{"book_ids": [...]}`)
 * and as a pseudo-XML tag (`<present_recommendations book_ids=[...]/>`).
 */
function sanitizeReply(text: string): string {
  return text
    .replace(/<present_recommendations\b[^>]*\/?>/gi, "")
    .replace(/\{[\s\S]*"book_ids"[\s\S]*\}\s*$/m, "")
    .trim();
}
