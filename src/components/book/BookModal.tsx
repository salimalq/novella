"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { X, BookMarked, BookPlus, Check, BookOpen } from "lucide-react";
import { useModalStore } from "@/store/modal-store";
import { useLibraryStore } from "@/store/library-store";
import RatingStars from "@/components/ui/RatingStars";
import Button from "@/components/ui/Button";
import WhereToBuy from "./WhereToBuy";
import { formatYear } from "@/lib/utils";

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

  return (
    <AnimatePresence>
      {book && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={close}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={book.title}
            className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-lg bg-surface shadow-e3 sm:max-w-3xl sm:rounded-lg"
            initial={{ opacity: 0, y: 24, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.99 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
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
              className="absolute right-3.5 top-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-foreground shadow-e1 ring-1 ring-border backdrop-blur transition-colors hover:bg-surface-raised"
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
                  <h2 className="font-display text-[1.75rem] font-semibold leading-[1.15] tracking-tight text-balance sm:text-h1">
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
                    {inMyBooks ? (
                      <Button variant="secondary" onClick={() => removeFromMyBooks(book.id)}>
                        <Check size={15} /> In My Books
                      </Button>
                    ) : (
                      <Button variant="primary" onClick={() => addToMyBooks(book)}>
                        <BookMarked size={15} /> Add to My Books
                      </Button>
                    )}
                    {inWantToRead ? (
                      <Button variant="outline" onClick={() => removeFromWantToRead(book.id)}>
                        <Check size={15} /> On Want to Read
                      </Button>
                    ) : (
                      <Button variant="outline" onClick={() => addToWantToRead(book)}>
                        <BookPlus size={15} /> Want to Read
                      </Button>
                    )}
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
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
