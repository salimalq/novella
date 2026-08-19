import { NextRequest, NextResponse } from "next/server";
import { getWorkDescription } from "@/lib/books-api";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  const description = await getWorkDescription(id);
  return NextResponse.json({ description });
}
