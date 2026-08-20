import { NextRequest, NextResponse } from "next/server";
import { searchBooks } from "@/lib/books-api";
import { LIMITS, checkRateLimit, rateLimitedResponse, withRateLimitHeaders } from "@/lib/rate-limit";

const MAX_QUERY_CHARS = 300;

export async function GET(request: NextRequest) {
  const rate = checkRateLimit(request, LIMITS.search);
  if (!rate.ok) {
    return rateLimitedResponse(rate, "Too many searches just now. Try again in a moment.");
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");
  const subject = searchParams.get("subject");
  const maxResults = Number(searchParams.get("maxResults") ?? 20);
  const startIndex = Number(searchParams.get("startIndex") ?? 0);
  const orderBy = searchParams.get("orderBy") as "relevance" | "newest" | "rating" | "popularity" | null;

  if (!q && !subject) {
    return NextResponse.json({ error: "Missing query" }, { status: 400 });
  }
  // Bounded so a multi-megabyte query string can't be relayed upstream on
  // our IP, and so Number() below can't be fed something absurd.
  if ((q?.length ?? 0) > MAX_QUERY_CHARS || (subject?.length ?? 0) > MAX_QUERY_CHARS) {
    return NextResponse.json({ error: "Query is too long" }, { status: 414 });
  }
  if (!Number.isFinite(maxResults) || !Number.isFinite(startIndex) || startIndex < 0) {
    return NextResponse.json({ error: "Invalid pagination" }, { status: 400 });
  }

  const query = subject
    ? subject.includes(" ")
      ? `subject:"${subject}"`
      : `subject:${subject}`
    : q!;

  try {
    const books = await searchBooks({
      query,
      maxResults: Math.min(Math.max(maxResults, 1), 40),
      startIndex: Math.min(startIndex, 1000),
      orderBy: orderBy ?? undefined,
    });
    return withRateLimitHeaders(NextResponse.json({ books }), rate);
  } catch {
    return NextResponse.json({ error: "Failed to fetch books" }, { status: 502 });
  }
}
