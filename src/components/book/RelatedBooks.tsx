"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { BookOpen, Layers, User, Sparkles } from "lucide-react";
import { Book } from "@/lib/types";
import { useModalStore } from "@/store/modal-store";
import RatingStars from "@/components/ui/RatingStars";
import { formatYear, cn } from "@/lib/utils";

interface RelatedPayload {
  series: Book[];
  seriesName: string | null;
  byAuthor: Book[];
  similar: Book[];
}

const EMPTY: RelatedPayload = { series: [], seriesName: null, byAuthor: [], similar: [] };

/**
 * Everything a reader wants immediately after deciding they like a book: the
 * rest of the series, the rest of the author, and the neighbours. Loaded only
 * once the sheet is open, since none of it is visible until they scroll.
 */
export default function RelatedBooks({ book }: { book: Book }) {
  const [data, setData] = useState<RelatedPayload | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setData(null);
    setFailed(false);

    fetch(`/api/books/related?id=${encodeURIComponent(book.id)}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((json: RelatedPayload) => {
        if (!cancelled) setData(json ?? EMPTY);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [book.id]);

  // Related reading is a bonus, not the point of the sheet. If it fails, the
  // sections simply aren't there rather than showing the reader an error about
  // something they never asked for.
  if (failed) return null;

  if (!data) {
    return (
      <div className="border-t border-border px-6 py-7 sm:px-9">
        <div className="h-3.5 w-40 rounded-sm animate-shimmer" />
        <div className="mt-5 flex gap-4 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="w-[6.5rem] shrink-0">
              <div className="aspect-[2/3] rounded-md animate-shimmer" />
              <div className="mt-2 h-3 w-[85%] rounded-sm animate-shimmer" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const author = book.authors[0];
  const hasAnything = data.series.length > 0 || data.byAuthor.length > 0 || data.similar.length > 0;
  if (!hasAnything) return null;

  return (
    <>
      <RelatedShelf
        icon={<Layers size={15} />}
        eyebrow="The series"
        title={data.seriesName ? data.seriesName : `More of ${book.title}`}
        subtitle="In publication order."
        books={data.series}
        showYear
      />
      <RelatedShelf
        icon={<User size={15} />}
        eyebrow="The author"
        title={`More by ${author}`}
        books={data.byAuthor}
      />
      <RelatedShelf
        icon={<Sparkles size={15} />}
        eyebrow="Nearby"
        title="Readers also reach for"
        subtitle={book.categories[0] ? `Other ${book.categories[0].toLowerCase()} titles.` : undefined}
        books={data.similar}
      />
    </>
  );
}

function RelatedShelf({
  icon,
  eyebrow,
  title,
  subtitle,
  books,
  showYear = false,
}: {
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  subtitle?: string;
  books: Book[];
  showYear?: boolean;
}) {
  if (books.length === 0) return null;

  return (
    <section className="border-t border-border px-6 py-7 sm:px-9">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm bg-accent-soft text-accent">
          {icon}
        </span>
        <div className="min-w-0">
          <p className="eyebrow">{eyebrow}</p>
          <h3 className="truncate font-display text-h3 font-semibold leading-snug">{title}</h3>
        </div>
      </div>
      {subtitle && <p className="-mt-2 mb-4 text-meta text-muted">{subtitle}</p>}

      {/* Horizontal rail rather than a grid: the sheet is already a scrolling
          column, and a wrapping grid of twelve covers would bury the buy links
          under a screen and a half of related reading. */}
      <div className="scrollbar-none -mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-1">
        {books.map((b, i) => (
          <RelatedCard key={b.id} book={b} showYear={showYear} index={i} />
        ))}
      </div>
    </section>
  );
}

function RelatedCard({
  book,
  showYear,
  index,
}: {
  book: Book;
  showYear: boolean;
  index: number;
}) {
  const open = useModalStore((s) => s.open);
  const year = formatYear(book.publishedDate);

  return (
    <button
      type="button"
      // Swaps the sheet to the chosen book rather than opening a second one,
      // so a reader can walk a series without a stack of modals behind them.
      onClick={() => open(book)}
      aria-label={`${book.title} by ${book.authors.join(", ")}. View details.`}
      style={{ animationDelay: `${Math.min(index * 0.03, 0.2)}s` }}
      className="animate-card-in group w-[6.5rem] shrink-0 cursor-pointer snap-start text-left sm:w-[7.5rem]"
    >
      <div
        className={cn(
          "relative aspect-[2/3] overflow-hidden rounded-md bg-surface-raised",
          "shadow-e1 ring-1 ring-black/[0.06] transition-[transform,box-shadow] duration-300",
          "group-hover:-translate-y-1 group-hover:shadow-e2 dark:ring-white/[0.06]"
        )}
      >
        {book.thumbnail ? (
          <Image
            src={book.thumbnail}
            alt=""
            fill
            sizes="120px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-accent-soft">
            <BookOpen size={16} className="text-accent" strokeWidth={1.5} />
          </div>
        )}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-gradient-to-r from-black/25 to-transparent" />
      </div>

      <h4 className="mt-2 line-clamp-2 min-h-[2.1rem] font-display text-micro font-semibold leading-snug">
        {book.title}
      </h4>
      <div className="mt-0.5 flex h-3.5 items-center gap-1.5">
        {showYear && year ? (
          <span className="text-micro tabular-nums text-muted">{year}</span>
        ) : (
          <RatingStars rating={book.averageRating} showCount={false} hideWhenEmpty />
        )}
      </div>
    </button>
  );
}
