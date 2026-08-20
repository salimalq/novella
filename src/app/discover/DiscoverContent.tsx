"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Book } from "@/lib/types";
import { genreBySlug } from "@/lib/genres";
import Filters, { DiscoverSort } from "@/components/discover/Filters";
import BookGrid from "@/components/book/BookGrid";
import { GridSkeleton, ErrorState } from "@/components/ui/States";
import Button from "@/components/ui/Button";
import SearchBar from "@/components/layout/SearchBar";

const PAGE_SIZE = 20;

export default function DiscoverContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialQuery = searchParams.get("q") ?? "";
  const initialGenre = searchParams.get("genre") ?? "";

  const [query] = useState(initialQuery);
  const [genre, setGenre] = useState(initialGenre);
  const [sort, setSort] = useState<DiscoverSort>(query ? "relevance" : "popularity");

  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const [startIndex, setStartIndex] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const buildQuery = () => {
    if (query) return query;
    const g = genreBySlug(genre);
    if (g) return g.subject.includes(" ") ? `subject:"${g.subject}"` : `subject:${g.subject}`;
    return "subject:fiction";
  };

  const fetchPage = async (offset: number, replace: boolean) => {
    replace ? setLoading(true) : setLoadingMore(true);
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
  };

  useEffect(() => {
    fetchPage(0, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, genre, sort]);

  const handleGenreChange = (v: string) => {
    setGenre(v);
    const params = new URLSearchParams();
    if (v) params.set("genre", v);
    router.replace(`/discover${params.toString() ? `?${params}` : ""}`, { scroll: false });
  };

  const genreLabel = genreBySlug(genre)?.label;
  const title = query ? `Results for “${query}”` : genreLabel ?? "Discover Books";
  const subtitle = query
    ? "Refine with the controls below, or start a new search."
    : genreLabel
      ? `The best of ${genreLabel.toLowerCase()}, sorted your way.`
      : "Follow your curiosity — by popularity, rating, genre, or what's new.";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="mb-7">
        <h1 className="font-display text-h1 font-semibold tracking-tight text-balance">{title}</h1>
        <p className="mt-1.5 text-meta text-muted">{subtitle}</p>
        <div className="mt-5 max-w-xl md:hidden">
          <SearchBar />
        </div>
      </header>

      <div className="mb-8">
        <Filters sort={sort} genre={genre} onSortChange={setSort} onGenreChange={handleGenreChange} />
      </div>

      {loading ? (
        <GridSkeleton count={15} />
      ) : error ? (
        <ErrorState onRetry={() => fetchPage(0, true)} />
      ) : (
        <>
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
  );
}
