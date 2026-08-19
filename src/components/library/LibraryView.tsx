"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { Search, BookMarked, BookPlus } from "lucide-react";
import { useLibraryStore } from "@/store/library-store";
import LibraryBookCard from "@/components/book/LibraryBookCard";
import { EmptyState } from "@/components/ui/States";
import Button from "@/components/ui/Button";
import { GridSkeleton } from "@/components/ui/States";

interface LibraryViewProps {
  variant: "my-books" | "want-to-read";
  title: string;
  description: string;
}

export default function LibraryView({ variant, title, description }: LibraryViewProps) {
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [readFilter, setReadFilter] = useState<"all" | "read" | "unread">("all");

  const myBooks = useLibraryStore((s) => s.myBooks);
  const wantToRead = useLibraryStore((s) => s.wantToRead);
  const removeFromMyBooks = useLibraryStore((s) => s.removeFromMyBooks);
  const removeFromWantToRead = useLibraryStore((s) => s.removeFromWantToRead);
  const toggleRead = useLibraryStore((s) => s.toggleRead);
  const moveToMyBooks = useLibraryStore((s) => s.moveToMyBooks);

  useEffect(() => setMounted(true), []);

  const entries = variant === "my-books" ? myBooks : wantToRead;

  const filtered = useMemo(() => {
    let list = entries;
    if (variant === "my-books" && readFilter !== "all") {
      list = list.filter((e) => (readFilter === "read" ? e.read : !e.read));
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (e) =>
          e.book.title.toLowerCase().includes(q) ||
          e.book.authors.some((a) => a.toLowerCase().includes(q))
      );
    }
    return list;
  }, [entries, query, readFilter, variant]);

  if (!mounted) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <GridSkeleton count={6} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold sm:text-3xl">{title}</h1>
          <p className="mt-1 text-sm text-muted">{description}</p>
        </div>
        {entries.length > 0 && (
          <div className="relative w-full sm:w-72">
            <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your list..."
              className="w-full rounded-full border border-border bg-surface-raised py-2.5 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-accent/40"
            />
          </div>
        )}
      </div>

      {variant === "my-books" && entries.length > 0 && (
        <div className="mb-6 flex gap-2">
          {(["all", "unread", "read"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setReadFilter(f)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium capitalize transition-colors ${
                readFilter === f ? "bg-accent text-accent-foreground" : "bg-surface-raised text-muted hover:text-foreground"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      )}

      {entries.length === 0 ? (
        <EmptyState
          icon={variant === "my-books" ? <BookMarked size={26} strokeWidth={1.5} /> : <BookPlus size={26} strokeWidth={1.5} />}
          title={variant === "my-books" ? "Your library is empty" : "Nothing on your reading list yet"}
          description={
            variant === "my-books"
              ? "Books you add to your library will show up here."
              : "Save books you want to read later, and they'll appear here."
          }
          action={
            <Link href="/discover">
              <Button variant="primary">Discover books</Button>
            </Link>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState title="No matches" description="Try a different search or filter." />
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filtered.map((entry) => (
            <LibraryBookCard
              key={entry.book.id}
              entry={entry}
              variant={variant}
              onRemove={variant === "my-books" ? removeFromMyBooks : removeFromWantToRead}
              onToggleRead={variant === "my-books" ? toggleRead : undefined}
              onMove={variant === "want-to-read" ? moveToMyBooks : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
