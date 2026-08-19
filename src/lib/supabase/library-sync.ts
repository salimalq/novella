"use client";

import { getSupabaseBrowserClient } from "./client";
import { Book, LibraryEntry } from "@/lib/types";

export type LibraryStatus = "my_books" | "want_to_read";

export interface CloudLibrary {
  myBooks: LibraryEntry[];
  wantToRead: LibraryEntry[];
}

interface Row {
  book_id: string;
  status: LibraryStatus;
  read: boolean;
  book_data: Book;
  added_at: string;
}

function byNewest(a: LibraryEntry, b: LibraryEntry) {
  return b.addedAt.localeCompare(a.addedAt);
}

export async function fetchCloudLibrary(userId: string): Promise<CloudLibrary | null> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("library_entries")
    .select("book_id,status,read,book_data,added_at")
    .eq("user_id", userId);

  if (error || !data) {
    console.error("Failed to fetch cloud library:", error);
    return null;
  }

  const myBooks: LibraryEntry[] = [];
  const wantToRead: LibraryEntry[] = [];
  for (const row of data as Row[]) {
    const entry: LibraryEntry = { book: row.book_data, addedAt: row.added_at, read: row.read };
    if (row.status === "my_books") myBooks.push(entry);
    else wantToRead.push(entry);
  }

  return { myBooks: myBooks.sort(byNewest), wantToRead: wantToRead.sort(byNewest) };
}

export async function upsertCloudEntry(
  userId: string,
  book: Book,
  status: LibraryStatus,
  read = false
): Promise<void> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;
  const { error } = await supabase.from("library_entries").upsert(
    {
      user_id: userId,
      book_id: book.id,
      status,
      read,
      book_data: book,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,book_id,status" }
  );
  if (error) console.error("Failed to save to cloud library:", error);
}

export async function updateCloudRead(userId: string, bookId: string, read: boolean): Promise<void> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;
  const { error } = await supabase
    .from("library_entries")
    .update({ read, updated_at: new Date().toISOString() })
    .eq("user_id", userId)
    .eq("book_id", bookId)
    .eq("status", "my_books");
  if (error) console.error("Failed to update read status:", error);
}

export async function deleteCloudEntry(userId: string, bookId: string, status: LibraryStatus): Promise<void> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;
  const { error } = await supabase
    .from("library_entries")
    .delete()
    .eq("user_id", userId)
    .eq("book_id", bookId)
    .eq("status", status);
  if (error) console.error("Failed to remove from cloud library:", error);
}

export async function migrateLocalToCloud(
  userId: string,
  local: { myBooks: LibraryEntry[]; wantToRead: LibraryEntry[] }
): Promise<boolean> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return false;

  const rows = [
    ...local.myBooks.map((e) => ({
      user_id: userId,
      book_id: e.book.id,
      status: "my_books" as const,
      read: Boolean(e.read),
      book_data: e.book,
      added_at: e.addedAt,
    })),
    ...local.wantToRead.map((e) => ({
      user_id: userId,
      book_id: e.book.id,
      status: "want_to_read" as const,
      read: false,
      book_data: e.book,
      added_at: e.addedAt,
    })),
  ];
  if (rows.length === 0) return true;

  const { error } = await supabase
    .from("library_entries")
    .upsert(rows, { onConflict: "user_id,book_id,status", ignoreDuplicates: true });

  if (error) {
    console.error("Failed to migrate local library to cloud:", error);
    return false;
  }
  return true;
}
