import { NextRequest, NextResponse } from "next/server";
import { searchBooks } from "@/lib/books-api";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");
  const subject = searchParams.get("subject");
  const maxResults = Number(searchParams.get("maxResults") ?? 20);
  const startIndex = Number(searchParams.get("startIndex") ?? 0);
  const orderBy = searchParams.get("orderBy") as "relevance" | "newest" | "rating" | "popularity" | null;

  if (!q && !subject) {
    return NextResponse.json({ error: "Missing query" }, { status: 400 });
  }

  const query = subject
    ? subject.includes(" ")
      ? `subject:"${subject}"`
      : `subject:${subject}`
    : q!;

  try {
    const books = await searchBooks({
      query,
      maxResults: Math.min(maxResults, 40),
      startIndex,
      orderBy: orderBy ?? undefined,
    });
    return NextResponse.json({ books });
  } catch {
    return NextResponse.json({ error: "Failed to fetch books" }, { status: 502 });
  }
}
