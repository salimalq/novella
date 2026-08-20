"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { BookOpen, BookPlus, Check, ArrowRight } from "lucide-react";
import { Book } from "@/lib/types";
import { useBooks } from "@/hooks/useBooks";
import { useModalStore } from "@/store/modal-store";
import { useLibraryStore } from "@/store/library-store";
import RatingStars from "@/components/ui/RatingStars";
import Button from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";
import { formatYear, truncate, cn } from "@/lib/utils";

/** How many leading covers the hero has already shown from the same query. */
const HERO_TAKES = 6;

/**
 * Picks the strongest book the result set can offer, then degrades rather
 * than failing: a featured slot holding an unrated one-off edition is worse
 * than no featured slot, but an empty band on a slow day is worse still.
 */
function pickFeature(books: Book[]): Book | null {
  const withCovers = books.filter((b) => b.thumbnail);
  // Skip what the hero is already showing so the page doesn't feature a book
  // the reader passed thirty pixels ago.
  const pool = withCovers.slice(HERO_TAKES);
  const candidates = pool.length > 0 ? pool : withCovers;

  return (
    candidates.find((b) => b.averageRating !== null && b.ratingsCount >= 20) ??
    candidates.find((b) => b.averageRating !== null) ??
    candidates[0] ??
    null
  );
}

/**
 * One book, given room. The home page is otherwise a stack of horizontal
 * rails — and without a change of format the eye stops registering any single
 * title. This band breaks that rhythm, and is the only place on the page where
 * a synopsis is visible before a click.
 */
export default function Spotlight() {
  // Reuses the hero's query rather than inventing a narrower one. Nichey
  // subject strings ("award winning fiction" and friends) do come back from
  // the catalogue, but full of one-off editions with no rating and no
  // synopsis — which is exactly the book this band must never feature.
  // Same arguments as the hero, deliberately: identical options mean this
  // shares the hero's cache entry instead of paying for a second expensive
  // rating-sorted round trip to the catalogue.
  const { books, loading } = useBooks({
    q: "subject:fiction",
    orderBy: "rating",
    maxResults: 12,
  });

  // Derived, not synced. The feature is a pure function of the result set, so
  // holding it in state would only add a render and a chance to drift.
  const book = useMemo(() => pickFeature(books), [books]);

  // Tagged with the id it belongs to, so a late response for a previous
  // feature can never be painted under a different book's title.
  const [fetched, setFetched] = useState<{ id: string; text: string | null } | null>(null);
  const description = book
    ? book.description || (fetched?.id === book.id ? fetched.text : null)
    : null;

  const openModal = useModalStore((s) => s.open);
  const addToWantToRead = useLibraryStore((s) => s.addToWantToRead);
  const removeFromWantToRead = useLibraryStore((s) => s.removeFromWantToRead);
  const saved = useLibraryStore((s) =>
    book ? s.wantToRead.some((e) => e.book.id === book.id) : false
  );

  // The search endpoint returns descriptions only sometimes; the detail
  // endpoint always does. Without this the band's whole reason to exist —
  // showing a synopsis up front — silently disappears.
  const needsDetail = Boolean(book && !book.description && fetched?.id !== book.id);
  const bookId = book?.id;

  useEffect(() => {
    if (!bookId || !needsDetail) return;
    let cancelled = false;
    fetch(`/api/books/detail?id=${encodeURIComponent(bookId)}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setFetched({ id: bookId, text: data.description ?? null });
      })
      .catch(() => {
        // Mark it attempted either way — the subjects fallback renders instead,
        // and without this the effect would retry on every render.
        if (!cancelled) setFetched({ id: bookId, text: null });
      });
    return () => {
      cancelled = true;
    };
  }, [bookId, needsDetail]);

  if (loading) return <SpotlightSkeleton />;
  if (!book) return null;

  const year = formatYear(book.publishedDate);

  return (
    <section className="paper-grain relative overflow-hidden border-y border-border bg-surface-sunken">
      {/* The book's own jacket, blurred past legibility, as the band's ground.
          Every spotlight therefore takes its colour from the book it features. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {book.thumbnail && (
          <Image
            src={book.thumbnail}
            alt=""
            fill
            sizes="100vw"
            className="animate-drift scale-150 object-cover opacity-25 blur-3xl saturate-150"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-surface-sunken via-surface-sunken/85 to-surface-sunken/55" />
      </div>

      <div className="shell relative py-12 sm:py-16">
        <Reveal>
          <div className="grid grid-cols-1 items-center gap-8 sm:grid-cols-[13rem_1fr] sm:gap-11 lg:grid-cols-[16rem_1fr] lg:gap-14">
            <button
              onClick={() => openModal(book)}
              aria-label={`${book.title} by ${book.authors.join(", ")}. View details.`}
              className="group mx-auto w-40 cursor-pointer sm:mx-0 sm:w-full"
            >
              <div className="relative aspect-[2/3] overflow-hidden rounded-md bg-surface-raised shadow-e3 ring-1 ring-black/10 transition-transform duration-300 ease-out group-hover:-translate-y-1.5 dark:ring-white/10">
                {book.thumbnail ? (
                  <Image
                    src={book.thumbnail}
                    alt={`Cover of ${book.title}`}
                    fill
                    sizes="(max-width: 640px) 160px, 256px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-accent-soft">
                    <BookOpen size={30} className="text-accent" strokeWidth={1.5} />
                  </div>
                )}
                <div className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-r from-black/25 to-transparent" />
              </div>
            </button>

            <div className="min-w-0 text-center sm:text-left">
              <p className="eyebrow text-accent">Worth your evening</p>

              <h2 className="mt-2.5 font-display text-title font-semibold leading-tight tracking-tight text-balance sm:text-h1">
                {book.title}
              </h2>

              <p className="mt-2 text-lede text-muted">
                by <span className="font-medium text-foreground">{book.authors.join(", ")}</span>
                {year && <span className="text-muted"> · {year}</span>}
              </p>

              <div className="mt-3 flex justify-center sm:justify-start">
                <RatingStars rating={book.averageRating} count={book.ratingsCount} size="md" />
              </div>

              {description ? (
                <p className="mx-auto mt-5 max-w-prose text-body leading-relaxed text-muted text-pretty sm:mx-0">
                  {truncate(description.replace(/\s+/g, " "), 320)}
                </p>
              ) : (
                // Not every catalogue record carries a synopsis. Subjects keep
                // the band from collapsing to a title and two buttons.
                book.categories.length > 0 && (
                  <div className="mt-5 flex flex-wrap justify-center gap-1.5 sm:justify-start">
                    {book.categories.slice(0, 5).map((c) => (
                      <span
                        key={c}
                        className="rounded-sm bg-surface px-2.5 py-1 text-micro font-medium text-muted shadow-e1"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                )
              )}

              <div className="mt-7 flex flex-wrap justify-center gap-2.5 sm:justify-start">
                <Button onClick={() => openModal(book)}>
                  Read more
                  <ArrowRight size={15} />
                </Button>
                <Button
                  variant="outline"
                  onClick={() => (saved ? removeFromWantToRead(book.id) : addToWantToRead(book))}
                >
                  <span
                    key={saved ? "saved" : "unsaved"}
                    className={cn("inline-flex", saved && "animate-check-pop")}
                  >
                    {saved ? <Check size={15} className="text-secondary" /> : <BookPlus size={15} />}
                  </span>
                  {saved ? "On Want to Read" : "Want to Read"}
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function SpotlightSkeleton() {
  return (
    <section className="border-y border-border bg-surface-sunken">
      <div className="shell py-12 sm:py-16">
        <div className="grid grid-cols-1 items-center gap-8 sm:grid-cols-[13rem_1fr] sm:gap-11 lg:grid-cols-[16rem_1fr] lg:gap-14">
          <div className="mx-auto aspect-[2/3] w-40 rounded-md animate-shimmer sm:mx-0 sm:w-full" />
          <div className="w-full">
            <div className="h-3 w-32 rounded-sm animate-shimmer" />
            <div className="mt-4 h-7 w-3/4 rounded-sm animate-shimmer" />
            <div className="mt-3 h-4 w-44 rounded-sm animate-shimmer" />
            <div className="mt-6 space-y-2.5">
              <div className="h-3.5 w-full rounded-sm animate-shimmer" />
              <div className="h-3.5 w-full rounded-sm animate-shimmer" />
              <div className="h-3.5 w-2/3 rounded-sm animate-shimmer" />
            </div>
            <div className="mt-7 h-10 w-56 rounded-md animate-shimmer" />
          </div>
        </div>
      </div>
    </section>
  );
}
