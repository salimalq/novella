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
      aria-label={`${book.title} by ${book.authors.join(", ")}. View details.`}
      className="group flex w-full shrink-0 items-center gap-3 rounded-md border border-border bg-surface p-2.5 text-left shadow-e1 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-e2 sm:w-[17rem]"
    >
      <div className="relative h-[4.25rem] w-11 shrink-0 overflow-hidden rounded-sm bg-accent-soft shadow-e1">
        {book.thumbnail ? (
          <Image src={book.thumbnail} alt="" fill sizes="44px" className="object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <BookOpen size={15} className="text-accent" />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 font-display text-meta font-semibold leading-snug">{book.title}</p>
        <p className="mt-0.5 truncate text-micro text-muted">{book.authors.join(", ")}</p>
        <div className="mt-1 flex h-4 items-center">
          <RatingStars rating={book.averageRating} showCount={false} hideWhenEmpty />
        </div>
      </div>
    </button>
  );
}
