import { NextRequest, NextResponse } from "next/server";
import { getPriceComparison } from "@/lib/pricing/aggregate";
import { LIMITS, checkRateLimit, rateLimitedResponse, withRateLimitHeaders } from "@/lib/rate-limit";

/** Retail APIs downstream have their own quotas; keep params sane. */
const MAX_PARAM_CHARS = 300;

export async function GET(request: NextRequest) {
  const rate = checkRateLimit(request, LIMITS.prices);
  if (!rate.ok) return rateLimitedResponse(rate, "Too many price checks. Try again shortly.");

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const isbn13 = searchParams.get("isbn13");
  const isbn10 = searchParams.get("isbn10");
  const title = searchParams.get("title");
  const author = searchParams.get("author");
  const previewLink = searchParams.get("previewLink");

  if (!id || !title) {
    return NextResponse.json({ error: "Missing id or title" }, { status: 400 });
  }
  if ([id, isbn13, isbn10, title, author, previewLink].some((v) => (v?.length ?? 0) > MAX_PARAM_CHARS)) {
    return NextResponse.json({ error: "Parameter too long" }, { status: 414 });
  }
  // previewLink is echoed back to the client and rendered as a link; only
  // http(s) may pass, so a javascript: or data: URL can never reach the page.
  if (previewLink && !/^https?:\/\//i.test(previewLink)) {
    return NextResponse.json({ error: "Invalid preview link" }, { status: 400 });
  }

  try {
    const comparison = await getPriceComparison({
      id,
      isbn13,
      isbn10,
      title,
      authors: author ? [author] : [],
      previewLink: previewLink || null,
    });
    return withRateLimitHeaders(NextResponse.json(comparison), rate);
  } catch (err) {
    console.error("Price comparison failed:", err);
    return NextResponse.json({ error: "Failed to compare prices" }, { status: 502 });
  }
}
