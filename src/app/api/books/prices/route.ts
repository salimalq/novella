import { NextRequest, NextResponse } from "next/server";
import { getPriceComparison } from "@/lib/pricing/aggregate";

export async function GET(request: NextRequest) {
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

  try {
    const comparison = await getPriceComparison({
      id,
      isbn13,
      isbn10,
      title,
      authors: author ? [author] : [],
      previewLink: previewLink || null,
    });
    return NextResponse.json(comparison);
  } catch (err) {
    console.error("Price comparison failed:", err);
    return NextResponse.json({ error: "Failed to compare prices" }, { status: 502 });
  }
}
