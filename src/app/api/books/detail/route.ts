import { NextRequest, NextResponse } from "next/server";
import { getWorkDescription } from "@/lib/books-api";
import { LIMITS, checkRateLimit, rateLimitedResponse, withRateLimitHeaders } from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  const rate = checkRateLimit(request, LIMITS.detail);
  if (!rate.ok) return rateLimitedResponse(rate, "Too many requests. Try again shortly.");

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  // Work ids are short alphanumerics ("OL45804W"); anything else is being
  // used to build a URL we did not intend to fetch.
  if (!id || !/^[A-Za-z0-9]{1,32}$/.test(id)) {
    return NextResponse.json({ error: "Missing or invalid id" }, { status: 400 });
  }
  const description = await getWorkDescription(id);
  return withRateLimitHeaders(NextResponse.json({ description }), rate);
}
