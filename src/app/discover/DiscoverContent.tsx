"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Book } from "@/lib/types";
import { genreBySlug } from "@/lib/genres";
import Filters, { DiscoverSort, isDiscoverSort } from "@/components/discover/Filters";
import BookGrid from "@/components/book/BookGrid";
import { GridSkeleton, ErrorState } from "@/components/ui/States";
import Button from "@/components/ui/Button";
import SearchBar from "@/components/layout/SearchBar";
import PageHeader from "@/components/layout/PageHeader";

const PAGE_SIZE = 20;

export default function DiscoverContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  /**
   * The URL is the single source of truth for what this page shows.
   *
   * These were previously copied into `useState` on mount, which meant a
   * search made *from* this page pushed a new `?q=` that the already-mounted
   * component never read — the heading changed and the grid did not. Deriving
   * on every render also makes the footer's `?sort=` links and the browser's
   * back button work, which they did not before.
   */
  const query = searchParams.get("q") ?? "";
  const genre = searchParams.get("genre") ?? "";
  const sortParam = searchParams.get("sort");
  const sort: DiscoverSort = isDiscoverSort(sortParam)
    ? sortParam
    : query
      ? "relevance"
      : "popularity";

  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const [startIndex, setStartIndex] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const buildQuery = useCallback(() => {
    if (query) return query;
    const g = genreBySlug(genre);
    if (g) return g.subject.includes(" ") ? `subject:"${g.subject}"` : `subject:${g.subject}`;
    return "subject:fiction";
  }, [query, genre]);

  const fetchPage = useCallback(
    async (offset: number, replace: boolean) => {
      if (replace) setLoading(true);
      else setLoadingMore(true);
      setError(false);
      try {
        const params = new URLSearchParams({
          q: buildQuery(),
          maxResults: String(PAGE_SIZE),
          startIndex: String(offset),
        });
        if (sort !== "relevance") params.set("orderBy", sort);
        const res = await fetch(`/api/books/search?${params.toString()}`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        const newBooks: Book[] = data.books ?? [];
        setBooks((prev) => (replace ? newBooks : [...prev, ...newBooks]));
        setHasMore(newBooks.length >= PAGE_SIZE);
        setStartIndex(offset + PAGE_SIZE);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [buildQuery, sort]
  );

  useEffect(() => {
    fetchPage(0, true);
  }, [fetchPage]);

  /** Writes a control's value to the URL; the render above reads it back. */
  const setParam = (key: "genre" | "sort", value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    router.replace(`/discover${params.toString() ? `?${params}` : ""}`, { scroll: false });
  };

  const genreLabel = genreBySlug(genre)?.label;
  const title = query ? `Results for “${query}”` : (genreLabel ?? "Discover Books");
  const description = query
    ? "Refine with the controls below, or start a new search."
    : genreLabel
      ? `The best of ${genreLabel.toLowerCase()}, sorted your way.`
      : "Follow your curiosity — by popularity, rating, genre, or what's new.";

  return (
    <div>
      <PageHeader
        eyebrow={query ? "Search" : "Browse"}
        title={title}
        description={description}
        actions={
          <div className="w-full sm:w-72 md:hidden">
            <SearchBar />
          </div>
        }
      >
        <Filters
          sort={sort}
          genre={genre}
          onSortChange={(v) => setParam("sort", v)}
          onGenreChange={(v) => setParam("genre", v)}
        />
      </PageHeader>

      <div className="shell py-10 sm:py-12">
        {loading ? (
          <GridSkeleton count={15} />
        ) : error ? (
          <ErrorState onRetry={() => fetchPage(0, true)} />
        ) : (
          <>
            {books.length > 0 && (
              <p className="mb-6 text-meta text-muted" aria-live="polite">
                Showing <span className="font-medium tabular-nums text-foreground">{books.length}</span>{" "}
                {books.length === 1 ? "book" : "books"}
                {genreLabel && !query && <> in {genreLabel}</>}
              </p>
            )}

            <BookGrid books={books} query={query} />

            {hasMore && books.length > 0 && (
              <div className="mt-12 flex justify-center">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => fetchPage(startIndex, false)}
                  disabled={loadingMore}
                >
                  {loadingMore && <Loader2 size={15} className="animate-spin" />}
                  {loadingMore ? "Loading…" : "Load more books"}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
