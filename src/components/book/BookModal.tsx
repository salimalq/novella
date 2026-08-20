"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { X, BookMarked, BookPlus, Check, BookOpen } from "lucide-react";
import { useModalStore } from "@/store/modal-store";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useLibraryStore } from "@/store/library-store";
import RatingStars from "@/components/ui/RatingStars";
import Button from "@/components/ui/Button";
import WhereToBuy from "./WhereToBuy";
import RelatedBooks from "./RelatedBooks";
import { formatYear, cn } from "@/lib/utils";

export default function BookModal() {
  const book = useModalStore((s) => s.book);
  const close = useModalStore((s) => s.close);

  const addToMyBooks = useLibraryStore((s) => s.addToMyBooks);
  const removeFromMyBooks = useLibraryStore((s) => s.removeFromMyBooks);
  const addToWantToRead = useLibraryStore((s) => s.addToWantToRead);
  const removeFromWantToRead = useLibraryStore((s) => s.removeFromWantToRead);
  // Subscribe to the derived booleans, not to `isInMyBooks`/`isInWantToRead`.
  // Selecting those functions returns a stable identity, so Zustand would
  // never re-render this component and the buttons would never flip state.
  const inMyBooks = useLibraryStore((s) => (book ? s.myBooks.some((e) => e.book.id === book.id) : false));
  const inWantToRead = useLibraryStore((s) => (book ? s.wantToRead.some((e) => e.book.id === book.id) : false));

  const [description, setDescription] = useState<string | null>(null);
  const [descLoading, setDescLoading] = useState(false);
  const dialogRef = useFocusTrap<HTMLDivElement>(Boolean(book));

  useEffect(() => {
    if (!book) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [book, close]);

  // Choosing a related book swaps the sheet's contents in place. Without this
  // the reader stays scrolled at the related shelves they just clicked from,
  // looking at a new book's related shelves and never seeing its cover.
  useEffect(() => {
    dialogRef.current?.scrollTo({ top: 0 });
  }, [book?.id, dialogRef]);

  useEffect(() => {
    if (!book) return;
    if (book.description) {
      setDescription(book.description);
      return;
    }
    setDescription(null);
    setDescLoading(true);
    fetch(`/api/books/detail?id=${encodeURIComponent(book.id)}`)
      .then((res) => res.json())
      .then((data) => setDescription(data.description ?? null))
      .catch(() => setDescription(null))
      .finally(() => setDescLoading(false));
  }, [book]);

  const year = book ? formatYear(book.publishedDate) : null;

  // Compact, reader-relevant facts only — ISBN and language are plumbing,
  // not something a browsing reader needs surfaced.
  const facts = book
    ? [year, book.pageCount ? `${book.pageCount} pages` : null, book.publisher].filter(Boolean)
    : [];

  if (!book) return null;

  /*
   * Plain conditional rendering with CSS entrance animation, deliberately not
   * AnimatePresence.
   *
   * Under AnimatePresence this overlay was never unmounted on close: the exit
   * animation ran to completion and the node stayed in the DOM at opacity 0,
   * leaving a transparent `inset-0` layer over the whole page that swallowed
   * every click until a reload. It reproduced with and without a child `key`,
   * with the ref on and off the motion component, with the nested exit removed,
   * with a tween instead of a spring, and with reduced motion disabled — so it
   * is something in this framer-motion/React pairing rather than a misuse that
   * could be corrected in place.
   *
   * A modal that can strand an invisible click-blocker over the app is not
   * worth a 150ms exit fade, so presence is React's job here and only the
   * entrance is animated. Reveal.tsx already takes this position for the same
   * reason. The entrance keyframes live in globals.css, which means the
   * reduced-motion override applies to them without extra wiring.
   */
  return (
    <div
      className="animate-overlay-in fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
      onClick={close}
    >
      <div className="w-full sm:max-w-3xl" onClick={(e) => e.stopPropagation()}>
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={book.title}
            tabIndex={-1}
            className="animate-sheet-in relative max-h-[92vh] w-full overflow-y-auto rounded-t-lg bg-surface shadow-e3 outline-none sm:rounded-lg"
          >
            {/* The book's own art, blurred, as an ambient header wash. */}
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-52 overflow-hidden rounded-t-lg">
              {book.thumbnail && (
                <Image src={book.thumbnail} alt="" fill sizes="768px" className="scale-125 object-cover blur-2xl saturate-[1.4] opacity-40" />
              )}
              <div className="absolute inset-0 bg-gradient-to-b from-surface/40 via-surface/80 to-surface" />
            </div>

            <button
              onClick={close}
              aria-label="Close"
              className="absolute right-3.5 top-3.5 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-surface/90 text-foreground shadow-e1 ring-1 ring-border backdrop-blur transition-colors hover:bg-surface-raised"
            >
              <X size={17} />
            </button>

            <div className="relative">
              <div className="grid grid-cols-1 gap-7 px-6 pb-6 pt-8 sm:grid-cols-[13.5rem_1fr] sm:gap-9 sm:px-9 sm:pt-10">
                {/* Cover is the anchor of the whole sheet. */}
                <div className="mx-auto w-40 sm:mx-0 sm:w-full">
                  <div className="relative aspect-[2/3] overflow-hidden rounded-md bg-surface-raised shadow-e3 ring-1 ring-black/10 dark:ring-white/10">
                    {book.thumbnail ? (
                      <Image src={book.thumbnail} alt={`Cover of ${book.title}`} fill sizes="216px" className="object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-accent-soft">
                        <BookOpen size={30} className="text-accent" strokeWidth={1.5} />
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-r from-black/25 to-transparent" />
                  </div>
                </div>

                <div className="min-w-0">
                  <h2 className="font-display text-title font-semibold tracking-tight text-balance sm:text-h1">
                    {book.title}
                  </h2>
                  {book.subtitle && (
                    <p className="mt-1.5 font-display text-h3 font-normal leading-snug text-muted text-pretty">
                      {book.subtitle}
                    </p>
                  )}
                  <p className="mt-2.5 text-body text-muted">
                    by <span className="font-medium text-foreground">{book.authors.join(", ")}</span>
                  </p>

                  <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <RatingStars rating={book.averageRating} count={book.ratingsCount} size="md" />
                    {facts.length > 0 && (
                      <>
                        {book.averageRating !== null && <span className="text-border">·</span>}
                        <span className="text-meta text-muted">{facts.join(" · ")}</span>
                      </>
                    )}
                  </div>

                  {book.categories.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {book.categories.slice(0, 4).map((c) => (
                        <span
                          key={c}
                          className="rounded-sm bg-surface-raised px-2.5 py-1 text-micro font-medium text-muted"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* One clear primary action, one secondary. */}
                  <div className="mt-6 flex flex-wrap gap-2.5">
                    <Button
                      variant={inMyBooks ? "secondary" : "primary"}
                      onClick={() => (inMyBooks ? removeFromMyBooks(book.id) : addToMyBooks(book))}
                    >
                      <ToggleIcon
                        active={inMyBooks}
                        activeIcon={<Check size={15} />}
                        inactiveIcon={<BookMarked size={15} />}
                      />
                      {inMyBooks ? "In My Books" : "Add to My Books"}
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() =>
                        inWantToRead ? removeFromWantToRead(book.id) : addToWantToRead(book)
                      }
                    >
                      <ToggleIcon
                        active={inWantToRead}
                        activeIcon={<Check size={15} className="text-secondary" />}
                        inactiveIcon={<BookPlus size={15} />}
                      />
                      {inWantToRead ? "On Want to Read" : "Want to Read"}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="border-t border-border px-6 py-7 sm:px-9">
                <h3 className="font-display text-h3 font-semibold">Synopsis</h3>
                {descLoading ? (
                  <div className="mt-3 space-y-2.5">
                    <div className="h-3.5 w-full rounded-sm animate-shimmer" />
                    <div className="h-3.5 w-full rounded-sm animate-shimmer" />
                    <div className="h-3.5 w-3/5 rounded-sm animate-shimmer" />
                  </div>
                ) : (
                  <p className="mt-2.5 max-w-prose whitespace-pre-line text-body leading-relaxed text-muted text-pretty">
                    {description || "No synopsis available for this title yet."}
                  </p>
                )}
              </div>

              <div className="border-t border-border px-6 py-7 sm:px-9">
                <WhereToBuy book={book} />
              </div>

              <RelatedBooks book={book} />
            </div>
          </div>
      </div>
    </div>
  );
}

/**
 * Swaps the icon on state change and pops the confirmation tick. The `key`
 * remounts the span so the CSS animation re-fires each time it becomes
 * active — the pop is what makes "saved" feel acknowledged rather than
 * merely re-rendered.
 */
function ToggleIcon({
  active,
  activeIcon,
  inactiveIcon,
}: {
  active: boolean;
  activeIcon: React.ReactNode;
  inactiveIcon: React.ReactNode;
}) {
  return (
    <span
      key={active ? "active" : "inactive"}
      className={cn("inline-flex", active && "animate-check-pop")}
    >
      {active ? activeIcon : inactiveIcon}
    </span>
  );
}
