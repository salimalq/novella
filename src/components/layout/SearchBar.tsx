"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Search, Loader2, X, CornerDownLeft } from "lucide-react";
import { Book } from "@/lib/types";
import { useModalStore } from "@/store/modal-store";
import RatingStars from "@/components/ui/RatingStars";
import { popover, DUR, EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  className?: string;
  mobile?: boolean;
  /** "lg" is the hero treatment — the primary entry point into the product. */
  size?: "md" | "lg";
  placeholder?: string;
  autoFocus?: boolean;
}

export default function SearchBar({
  className,
  mobile = false,
  size = "md",
  placeholder = "Search titles, authors, genres…",
  autoFocus = false,
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const openModal = useModalStore((s) => s.open);
  const router = useRouter();

  const isLarge = size === "lg";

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
    inputRef.current?.blur();
    router.push(`/discover?q=${encodeURIComponent(query)}`);
  };

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <form onSubmit={handleSubmit} className="group/search relative" role="search">
        <Search
          size={isLarge ? 19 : 16}
          className={cn(
            "pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted",
            "transition-colors duration-200 group-focus-within/search:text-accent",
            isLarge ? "left-4" : "left-3.5"
          )}
        />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          placeholder={placeholder}
          aria-label="Search books"
          autoFocus={autoFocus}
          className={cn(
            "w-full rounded-md border border-border bg-surface text-foreground outline-none",
            "placeholder:text-muted",
            "transition-[box-shadow,border-color] duration-200",
            "focus:border-accent/40 focus:shadow-e2",
            isLarge ? "h-14 pl-12 pr-24 text-body shadow-e1" : "h-10 pl-10 pr-9 text-meta"
          )}
        />

        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className={cn(
              "absolute top-1/2 -translate-y-1/2 rounded-sm p-1 text-muted transition-colors hover:text-foreground",
              isLarge ? "right-[5.5rem]" : "right-2.5"
            )}
          >
            <X size={isLarge ? 17 : 15} />
          </button>
        )}

        {isLarge && (
          <button
            type="submit"
            className={cn(
              "absolute right-2 top-1/2 flex h-10 -translate-y-1/2 items-center gap-1.5 rounded-sm px-3.5",
              "bg-accent text-meta font-medium text-accent-foreground",
              "transition-[filter,transform] duration-200 hover:brightness-110 active:scale-[0.98]"
            )}
          >
            Search
            <CornerDownLeft size={13} className="hidden sm:block opacity-70" />
          </button>
        )}
      </form>

      <AnimatePresence>
      {open && query.trim().length >= 2 && (
        <motion.div
          variants={popover}
          initial="hidden"
          animate="show"
          exit="exit"
          style={{ transformOrigin: "top center" }}
          className={cn(
            "absolute z-40 mt-2 max-h-[68vh] w-full overflow-y-auto rounded-lg border border-border bg-surface p-1.5 shadow-e3",
            mobile ? "left-0" : "min-w-[22rem]"
          )}
        >
          {loading && (
            <div className="flex items-center gap-2 px-3 py-5 text-meta text-muted">
              <Loader2 size={15} className="animate-spin" /> Searching…
            </div>
          )}

          {!loading && error && (
            <div className="flex flex-col items-start gap-2 px-3 py-5 text-meta text-muted">
              <span>Search didn&apos;t respond. Try again in a moment.</span>
              <button
                onClick={() => setRetryTick((t) => t + 1)}
                className="rounded-sm font-medium text-accent hover:underline"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && results.length === 0 && (
            <div className="px-3 py-5 text-meta text-muted">
              No books match “{query}”.
            </div>
          )}

          {!loading &&
            !error &&
            results.map((book, i) => (
              <motion.button
                key={book.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: DUR.base, ease: EASE_OUT, delay: i * 0.025 }}
                onClick={() => {
                  openModal(book);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-surface-raised"
              >
                <div className="h-14 w-[2.35rem] shrink-0 overflow-hidden rounded-sm bg-accent-soft shadow-e1">
                  {book.thumbnail && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={book.thumbnail} alt="" loading="lazy" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-meta font-semibold">{book.title}</p>
                  <p className="truncate text-micro text-muted">{book.authors.join(", ")}</p>
                  <div className="mt-0.5">
                    <RatingStars rating={book.averageRating} showCount={false} hideWhenEmpty />
                  </div>
                </div>
              </motion.button>
            ))}

          {!loading && !error && results.length > 0 && (
            <button
              onClick={handleSubmit}
              className="mt-1 w-full rounded-md px-3 py-2.5 text-center text-meta font-medium text-accent transition-colors hover:bg-surface-raised"
            >
              See all results for “{query}”
            </button>
          )}
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}
