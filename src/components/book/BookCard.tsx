"use client";

import Image from "next/image";
import { BookOpen } from "lucide-react";
import { Book } from "@/lib/types";
import { useModalStore } from "@/store/modal-store";
import RatingStars from "@/components/ui/RatingStars";
import { cn } from "@/lib/utils";

interface BookCardProps {
  book: Book;
  className?: string;
  size?: "sm" | "md";
  showGenre?: boolean;
  /** Eager-load covers that sit above the fold to avoid a blank first paint. */
  priority?: boolean;
  /** Fills its grid cell instead of using a fixed shelf width. */
  fluid?: boolean;
}

export default function BookCard({
  book,
  className,
  size = "md",
  showGenre = false,
  priority = false,
  fluid = false,
}: BookCardProps) {
  const open = useModalStore((s) => s.open);
  const width = fluid
    ? "w-full"
    : size === "sm"
      ? "w-[8.5rem] sm:w-[9.5rem]"
      : "w-[10rem] sm:w-[11rem]";

  return (
    <button
      type="button"
      onClick={() => open(book)}
      aria-label={`${book.title} by ${book.authors.join(", ")}. View details.`}
      className={cn(
        "group shrink-0 cursor-pointer text-left",
        "transition-transform duration-300 ease-out will-change-transform hover:-translate-y-1.5",
        width,
        className
      )}
    >
      <div
        className={cn(
          "relative aspect-[2/3] overflow-hidden rounded-md bg-surface-raised",
          "shadow-e1 ring-1 ring-black/[0.06] transition-shadow duration-300 group-hover:shadow-e2",
          "dark:ring-white/[0.06]"
        )}
      >
        {book.thumbnail ? (
          <Image
            src={book.thumbnail}
            alt=""
            fill
            sizes="(max-width: 640px) 160px, 176px"
            priority={priority}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-accent-soft p-3 text-center">
            <BookOpen size={20} className="text-accent" strokeWidth={1.5} />
            <span className="font-display text-micro leading-tight text-accent line-clamp-3">{book.title}</span>
          </div>
        )}

        {/* Light lifts off the cover as it rises — reads as depth, not a tint. */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-white/5 opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100" />

        {/* Spine highlight — a thin light edge that reads as a physical book. */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-gradient-to-r from-black/25 to-transparent" />

        {showGenre && book.categories[0] && (
          <span className="absolute left-2 top-2 rounded-sm bg-black/65 px-1.5 py-0.5 text-micro font-medium text-white backdrop-blur-sm">
            {book.categories[0]}
          </span>
        )}
      </div>

      <div className="mt-3">
        {/* Height is reserved for two lines so ratings stay on a shared baseline across a shelf. */}
        <h3 className="line-clamp-2 min-h-[2.4rem] font-display text-meta font-semibold leading-snug text-foreground">
          {book.title}
        </h3>
        <p className="mt-0.5 line-clamp-1 text-micro text-muted">{book.authors.join(", ")}</p>
        <div className="mt-1.5 flex h-4 items-center">
          <RatingStars rating={book.averageRating} showCount={false} hideWhenEmpty />
        </div>
      </div>
    </button>
  );
}
