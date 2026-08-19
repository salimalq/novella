"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2, X } from "lucide-react";
import { Book } from "@/lib/types";
import { useModalStore } from "@/store/modal-store";
import RatingStars from "@/components/ui/RatingStars";
import { cn } from "@/lib/utils";

export default function SearchBar({ className, mobile = false }: { className?: string; mobile?: boolean }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const openModal = useModalStore((s) => s.open);
  const router = useRouter();

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setLoading(false);
      setError(false);
      return;
    }
    setLoading(true);
    setError(false);
    const handle = setTimeout(async () => {
      try {
        const res = await fetch(`/api/books/search?q=${encodeURIComponent(query)}&maxResults=8`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        setResults(data.books ?? []);
      } catch {
        setResults([]);
        setError(true);
      } finally {
        setLoading(false);
      }
    }, 350);
    return () => clearTimeout(handle);
  }, [query, retryTick]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setOpen(false);
    router.push(`/discover?q=${encodeURIComponent(query)}`);
  };

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <form onSubmit={handleSubmit} className="relative">
        <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          placeholder="Search titles, authors, genres..."
          className="w-full rounded-lg border border-border bg-surface-raised py-2.5 pl-10 pr-9 text-sm outline-none transition-shadow focus:ring-2 focus:ring-accent/40"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
          >
            <X size={15} />
          </button>
        )}
      </form>

      {open && query.trim().length >= 2 && (
        <div
          className={cn(
            "absolute z-40 mt-2 max-h-[70vh] w-full overflow-y-auto rounded-xl border border-border bg-surface p-2 shadow-2xl",
            mobile ? "left-0" : "min-w-[380px]"
          )}
        >
          {loading && (
            <div className="flex items-center gap-2 px-3 py-4 text-sm text-muted">
              <Loader2 size={15} className="animate-spin" /> Searching...
            </div>
          )}
          {!loading && error && (
            <div className="flex flex-col items-start gap-2 px-3 py-4 text-sm text-muted">
              <span>Search failed. Please try again.</span>
              <button
                onClick={() => setRetryTick((t) => t + 1)}
                className="font-medium text-accent hover:underline"
              >
                Retry
              </button>
            </div>
          )}
          {!loading && !error && results.length === 0 && (
            <div className="px-3 py-4 text-sm text-muted">No books found for &quot;{query}&quot;.</div>
          )}
          {!loading &&
            !error &&
            results.map((book) => (
              <button
                key={book.id}
                onClick={() => {
                  openModal(book);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-surface-raised"
              >
                <div className="h-14 w-10 shrink-0 overflow-hidden rounded bg-accent-soft">
                  {book.thumbnail && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={book.thumbnail} alt="" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{book.title}</p>
                  <p className="truncate text-xs text-muted">{book.authors.join(", ")}</p>
                  <RatingStars rating={book.averageRating} showCount={false} />
                </div>
              </button>
            ))}
          {!loading && results.length > 0 && (
            <button
              onClick={handleSubmit}
              className="mt-1 w-full rounded-lg px-3 py-2 text-center text-xs font-medium text-accent hover:bg-surface-raised"
            >
              See all results for &quot;{query}&quot;
            </button>
          )}
        </div>
      )}
    </div>
  );
}
