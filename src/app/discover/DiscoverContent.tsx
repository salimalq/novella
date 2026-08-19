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

  const title = query ? `Results for "${query}"` : genreBySlug(genre)?.label ?? "Discover Books";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold sm:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-muted">
          Explore by popularity, rating, genre, or brand-new releases.
        </p>
        <div className="mt-4 max-w-md sm:hidden">
          <SearchBar />
        </div>
      </div>

      <div className="mb-6">
        <Filters sort={sort} genre={genre} onSortChange={setSort} onGenreChange={handleGenreChange} />
      </div>

      {loading ? (
        <GridSkeleton />
      ) : error ? (
        <ErrorState onRetry={() => fetchPage(0, true)} />
      ) : (
        <>
          <BookGrid books={books} query={query} />
          {hasMore && books.length > 0 && (
            <div className="mt-10 flex justify-center">
              <Button variant="outline" onClick={() => fetchPage(startIndex, false)} disabled={loadingMore}>
                {loadingMore && <Loader2 size={15} className="animate-spin" />}
                Load more books
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
