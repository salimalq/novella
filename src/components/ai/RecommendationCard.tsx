"use client";

import Image from "next/image";
import { BookOpen } from "lucide-react";
import { Book } from "@/lib/types";
import { useModalStore } from "@/store/modal-store";
import RatingStars from "@/components/ui/RatingStars";

export default function RecommendationCard({ book }: { book: Book }) {
  const open = useModalStore((s) => s.open);

  return (
    <button
      onClick={() => open(book)}
      className="flex w-full shrink-0 items-center gap-3 rounded-xl border border-border bg-surface p-2.5 text-left transition-colors hover:bg-surface-raised sm:w-64"
    >
      <div className="relative h-16 w-11 shrink-0 overflow-hidden rounded bg-accent-soft">
        {book.thumbnail ? (
          <Image src={book.thumbnail} alt={book.title} fill sizes="44px" className="object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <BookOpen size={16} className="text-accent" />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm font-medium leading-snug">{book.title}</p>
        <p className="mt-0.5 truncate text-xs text-muted">{book.authors.join(", ")}</p>
        <RatingStars rating={book.averageRating} showCount={false} />
      </div>
    </button>
  );
}
