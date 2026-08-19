"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { X, BookMarked, BookPlus, Check, BookOpen } from "lucide-react";
import { useModalStore } from "@/store/modal-store";
import { useLibraryStore } from "@/store/library-store";
import RatingStars from "@/components/ui/RatingStars";
import Badge from "@/components/ui/Badge";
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
  const isInMyBooks = useLibraryStore((s) => s.isInMyBooks);
  const isInWantToRead = useLibraryStore((s) => s.isInWantToRead);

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

  return (
    <AnimatePresence>
      {book && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            className="relative w-full sm:max-w-3xl max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-surface shadow-2xl"
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={close}
              aria-label="Close"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm hover:bg-black/60"
            >
              <X size={18} />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-6 p-6 sm:p-8">
              <div className="mx-auto w-40 sm:w-full">
                <div className="relative aspect-[2/3] overflow-hidden rounded-xl shadow-lg ring-1 ring-black/5">
                  {book.thumbnail ? (
                    <Image src={book.thumbnail} alt={book.title} fill sizes="220px" className="object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-accent-soft">
                      <BookOpen size={32} className="text-accent" strokeWidth={1.5} />
                    </div>
                  )}
                </div>
              </div>

              <div>
                {book.categories[0] && (
                  <Badge variant="secondary" className="mb-2">
                    {book.categories[0]}
                  </Badge>
                )}
                <h2 className="font-display text-2xl sm:text-3xl font-semibold leading-tight text-balance">
                  {book.title}
                </h2>
                {book.subtitle && <p className="mt-1 text-muted">{book.subtitle}</p>}
                <p className="mt-1.5 text-sm text-muted">by {book.authors.join(", ")}</p>

                <div className="mt-3">
                  <RatingStars rating={book.averageRating} count={book.ratingsCount} size="md" />
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  {isInMyBooks(book.id) ? (
                    <Button variant="secondary" size="sm" onClick={() => removeFromMyBooks(book.id)}>
                      <Check size={15} /> In My Books
                    </Button>
                  ) : (
                    <Button variant="primary" size="sm" onClick={() => addToMyBooks(book)}>
                      <BookMarked size={15} /> Add to My Books
                    </Button>
                  )}
                  {isInWantToRead(book.id) ? (
                    <Button variant="outline" size="sm" onClick={() => removeFromWantToRead(book.id)}>
                      <Check size={15} /> On Want to Read
                    </Button>
                  ) : (
                    <Button variant="outline" size="sm" onClick={() => addToWantToRead(book)}>
                      <BookPlus size={15} /> Want to Read
                    </Button>
                  )}
                </div>

                <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
                  {book.publishedDate && (
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-muted">Published</dt>
                      <dd>{formatYear(book.publishedDate)}</dd>
                    </div>
                  )}
                  {book.publisher && (
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-muted">Publisher</dt>
                      <dd className="truncate">{book.publisher}</dd>
                    </div>
                  )}
                  {book.pageCount ? (
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-muted">Pages</dt>
                      <dd>{book.pageCount}</dd>
                    </div>
                  ) : null}
                  {book.isbn13 && (
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-muted">ISBN-13</dt>
                      <dd>{book.isbn13}</dd>
                    </div>
                  )}
                  {book.language && (
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-muted">Language</dt>
                      <dd className="uppercase">{book.language}</dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>

            <div className="border-t border-border px-6 py-5 sm:px-8">
              <h3 className="font-display text-base font-medium">Synopsis</h3>
              {descLoading ? (
                <div className="mt-2.5 space-y-2">
                  <div className="h-3.5 w-full rounded animate-shimmer" />
                  <div className="h-3.5 w-full rounded animate-shimmer" />
                  <div className="h-3.5 w-2/3 rounded animate-shimmer" />
                </div>
              ) : (
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">
                  {description || "No synopsis available for this title yet."}
                </p>
              )}
            </div>

            {book.categories.length > 1 && (
              <div className="flex flex-wrap gap-2 px-6 pb-2 sm:px-8">
                {book.categories.map((c) => (
                  <Badge key={c} variant="outline">
                    {c}
                  </Badge>
                ))}
              </div>
            )}

            <div className="border-t border-border px-6 py-5 sm:px-8">
              <WhereToBuy book={book} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
