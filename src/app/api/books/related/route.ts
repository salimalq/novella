import { NextRequest, NextResponse } from "next/server";
import { getRelatedBooks, searchBooks } from "@/lib/books-api";
import { LIMITS, checkRateLimit, rateLimitedResponse, withRateLimitHeaders } from "@/lib/rate-limit";

/**
 * Takes the work id and resolves the book itself before looking sideways, so
 * the client only has to send an id. The client already holds the full Book,
 * but trusting a client-supplied author/series to build a Solr query is a
 * needless injection surface for something we can look up in one hop.
 */
export async function GET(request: NextRequest) {
  const rate = checkRateLimit(request, LIMITS.related);
  if (!rate.ok) return rateLimitedResponse(rate, "Too many requests. Try again shortly.");

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  // Interpolated straight into a Solr query below, so it is constrained to the
  // shape of a real work id rather than escaped after the fact.
  if (!id || !/^[A-Za-z0-9]{1,32}$/.test(id)) {
    return NextResponse.json({ error: "Missing or invalid id" }, { status: 400 });
  }

  try {
    const [book] = await searchBooks({ query: `key:"/works/${id}"`, maxResults: 1 });
    if (!book) {
      return NextResponse.json({ series: [], seriesName: null, byAuthor: [], similar: [] });
    }
    return withRateLimitHeaders(NextResponse.json(await getRelatedBooks(book)), rate);
  } catch {
    return NextResponse.json({ error: "Failed to fetch related books" }, { status: 502 });
  }
}
