"use client";

import Image from "next/image";
import { motion } from "framer-motion";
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
}

export default function BookCard({ book, className, size = "md", showGenre = false }: BookCardProps) {
  const open = useModalStore((s) => s.open);
  const width = size === "sm" ? "w-32 sm:w-36" : "w-40 sm:w-44";

  return (
    <motion.button
      type="button"
      onClick={() => open(book)}
      className={cn("group shrink-0 text-left cursor-pointer", width, className)}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-surface-raised shadow-sm ring-1 ring-black/5 transition-shadow duration-300 group-hover:shadow-xl">
        {book.thumbnail ? (
          <Image
            src={book.thumbnail}
            alt={book.title}
            fill
            sizes="200px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-accent-soft p-3 text-center">
            <BookOpen size={22} className="text-accent" strokeWidth={1.5} />
            <span className="font-display text-xs leading-tight text-accent">{book.title}</span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-black/0 to-black/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        {showGenre && book.categories[0] && (
          <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
            {book.categories[0]}
          </span>
        )}
      </div>
      <div className="mt-2.5">
        <h3 className="line-clamp-2 font-display text-sm font-medium leading-snug text-foreground">
          {book.title}
        </h3>
        <p className="mt-0.5 line-clamp-1 text-xs text-muted">{book.authors.join(", ")}</p>
        <div className="mt-1">
          <RatingStars rating={book.averageRating} count={book.ratingsCount} showCount={false} />
        </div>
      </div>
    </motion.button>
  );
}
