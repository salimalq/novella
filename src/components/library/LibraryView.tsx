"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { Search, BookMarked, BookPlus, X } from "lucide-react";
import { staggerDelay } from "@/lib/motion";
import { useLibraryStore } from "@/store/library-store";
import LibraryBookCard from "@/components/book/LibraryBookCard";
import LibraryStats from "./LibraryStats";
import PageHeader from "@/components/layout/PageHeader";
import { EmptyState, GridSkeleton } from "@/components/ui/States";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface LibraryViewProps {
  variant: "my-books" | "want-to-read";
  title: string;
  description: string;
}

const READ_FILTERS = ["all", "unread", "read"] as const;
type ReadFilter = (typeof READ_FILTERS)[number];

export default function LibraryView({ variant, title, description }: LibraryViewProps) {
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [readFilter, setReadFilter] = useState<ReadFilter>("all");

  const myBooks = useLibraryStore((s) => s.myBooks);
  const wantToRead = useLibraryStore((s) => s.wantToRead);
  const removeFromMyBooks = useLibraryStore((s) => s.removeFromMyBooks);
  const removeFromWantToRead = useLibraryStore((s) => s.removeFromWantToRead);
  const toggleRead = useLibraryStore((s) => s.toggleRead);
  const moveToMyBooks = useLibraryStore((s) => s.moveToMyBooks);

  useEffect(() => setMounted(true), []);

  const entries = variant === "my-books" ? myBooks : wantToRead;
  const readCount = useMemo(() => myBooks.filter((e) => e.read).length, [myBooks]);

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

  // The shelf lives in localStorage, so the server render has nothing to show.
  // The header renders regardless — only the grid waits — which stops the page
  // from popping its whole masthead into place on hydration.
  const eyebrow = variant === "my-books" ? "Your shelf" : "Your queue";

  return (
    <div>
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        actions={
          mounted && entries.length > 0 ? (
            <div className="relative w-full sm:w-72">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search your shelf…"
                aria-label="Search your library"
                className="h-10 w-full rounded-md border border-border bg-surface pl-9 pr-9 text-meta outline-none transition-[box-shadow,border-color] focus:border-accent/40 focus:shadow-e2"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-sm p-1 text-muted hover:text-foreground"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ) : null
        }
      >
        {mounted && entries.length > 0 && (
          <LibraryStats total={entries.length} read={readCount} variant={variant} />
        )}
      </PageHeader>

      <div className="shell py-10 sm:py-12">
        {!mounted ? (
          <GridSkeleton count={10} />
        ) : (
          <>
            {/* Segmented control reads as one object rather than three loose pills. */}
            {variant === "my-books" && entries.length > 0 && (
              <div className="mb-7 inline-flex rounded-md border border-border bg-surface p-1 shadow-e1">
                {READ_FILTERS.map((f) => (
                  <button
                    key={f}
                    onClick={() => setReadFilter(f)}
                    aria-pressed={readFilter === f}
                    className={cn(
                      "cursor-pointer rounded-sm px-4 py-2 text-meta font-medium capitalize transition-colors",
                      readFilter === f
                        ? "bg-accent text-accent-foreground shadow-e1"
                        : "text-muted hover:bg-surface-raised hover:text-foreground"
                    )}
                  >
                    {f}
                  </button>
                ))}
              </div>
            )}

            {entries.length === 0 ? (
              <EmptyState
                showGhostShelf
                title={variant === "my-books" ? "Your shelf is waiting" : "Nothing saved to read yet"}
                description={
                  variant === "my-books"
                    ? "Books you add will live here — track what you've read and pick up where you left off."
                    : "When a book catches your eye but it isn't the right moment, save it here for later."
                }
                action={
                  <div className="flex flex-wrap justify-center gap-2.5">
                    <Link href="/discover">
                      <Button variant="primary">Browse books</Button>
                    </Link>
                    <Link href="/ai">
                      <Button variant="outline">Ask the AI librarian</Button>
                    </Link>
                  </div>
                }
              />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={
                  variant === "my-books" ? (
                    <BookMarked size={22} strokeWidth={1.5} />
                  ) : (
                    <BookPlus size={22} strokeWidth={1.5} />
                  )
                }
                title="Nothing matches"
                description="Try a different search term, or clear the filter to see everything on this shelf."
                action={
                  <Button
                    variant="outline"
                    onClick={() => {
                      setQuery("");
                      setReadFilter("all");
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <div className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {/*
                 * CSS entrance, plain conditional rendering — not AnimatePresence.
                 *
                 * This grid previously animated in with a per-item delay and
                 * animated out with popLayout. Under prefers-reduced-motion the
                 * entrance never resolved, so every card sat at its `initial`
                 * opacity of 0: My Books and Want to Read rendered completely
                 * empty for those readers. Filtering was equally broken, because
                 * the same library never unmounted the cards it animated out —
                 * All, Read and Unread all showed the identical four books.
                 *
                 * Losing the gap-closing layout animation is a real cost, but a
                 * shelf that is invisible to anyone with reduced motion on, and a
                 * filter that silently does nothing, are not defensible trades.
                 * BookGrid on Discover already renders this way.
                 */}
                {filtered.map((entry, i) => (
                  <div
                    key={entry.book.id}
                    className="animate-card-in"
                    style={{ animationDelay: `${staggerDelay(i)}s` }}
                  >
                    <LibraryBookCard
                      entry={entry}
                      variant={variant}
                      onRemove={variant === "my-books" ? removeFromMyBooks : removeFromWantToRead}
                      onToggleRead={variant === "my-books" ? toggleRead : undefined}
                      onMove={variant === "want-to-read" ? moveToMyBooks : undefined}
                    />
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
