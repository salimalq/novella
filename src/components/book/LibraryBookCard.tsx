"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Trash2, CheckCircle2, Circle, ArrowRight } from "lucide-react";
import { SPRING_SOFT } from "@/lib/motion";
import { LibraryEntry } from "@/lib/types";
import { useModalStore } from "@/store/modal-store";
import RatingStars from "@/components/ui/RatingStars";
import { cn } from "@/lib/utils";

interface LibraryBookCardProps {
  entry: LibraryEntry;
  variant: "my-books" | "want-to-read";
  onRemove: (id: string) => void;
  onToggleRead?: (id: string) => void;
  onMove?: (id: string) => void;
}

export default function LibraryBookCard({
  entry,
  variant,
  onRemove,
  onToggleRead,
  onMove,
}: LibraryBookCardProps) {
  const { book, read } = entry;
  const open = useModalStore((s) => s.open);

  return (
    <div className="group relative">
      <button
        onClick={() => open(book)}
        aria-label={`${book.title} by ${book.authors.join(", ")}. View details.`}
        className="block w-full cursor-pointer text-left transition-transform duration-300 ease-out hover:-translate-y-1.5"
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
              sizes="(max-width: 640px) 45vw, 200px"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-accent-soft">
              <BookOpen size={20} className="text-accent" strokeWidth={1.5} />
            </div>
          )}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-gradient-to-r from-black/25 to-transparent" />

          <AnimatePresence>
            {variant === "my-books" && read && (
              <motion.span
                initial={{ opacity: 0, scale: 0.8, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={SPRING_SOFT}
                className="absolute left-2 top-2 flex items-center gap-1 rounded-sm bg-secondary px-2 py-0.5 text-micro font-semibold text-accent-foreground shadow-e1"
              >
                <CheckCircle2 size={11} /> Read
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-3">
          <h3 className="line-clamp-2 min-h-[2.4rem] font-display text-meta font-semibold leading-snug">
            {book.title}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-micro text-muted">{book.authors.join(", ")}</p>
          <div className="mt-1.5 flex h-4 items-center">
            <RatingStars rating={book.averageRating} showCount={false} hideWhenEmpty />
          </div>
        </div>
      </button>

      <div className="mt-2.5 flex items-center gap-1.5">
        {variant === "my-books" && onToggleRead && (
          <button
            onClick={() => onToggleRead(book.id)}
            aria-pressed={Boolean(read)}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-sm py-2 text-micro font-medium transition-colors",
              read
                ? "bg-secondary-soft text-secondary"
                : "bg-surface-raised text-muted hover:text-foreground"
            )}
          >
            <span key={read ? "read" : "unread"} className={cn("inline-flex", read && "animate-check-pop")}>
              {read ? <CheckCircle2 size={13} /> : <Circle size={13} />}
            </span>
            {read ? "Read" : "Mark as read"}
          </button>
        )}

        {variant === "want-to-read" && onMove && (
          <button
            onClick={() => onMove(book.id)}
            className="group/move flex flex-1 items-center justify-center gap-1.5 rounded-sm bg-accent-soft py-2 text-micro font-medium text-accent transition-[filter] hover:brightness-95"
          >
            Move to My Books
            <ArrowRight size={12} className="transition-transform duration-200 group-hover/move:translate-x-0.5" />
          </button>
        )}

        <button
          onClick={() => onRemove(book.id)}
          aria-label={`Remove ${book.title}`}
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-sm text-muted transition-colors",
            "hover:bg-danger/10 hover:text-danger",
            // Kept out of the way on desktop until hover; always reachable on touch.
            "[@media(pointer:fine)]:opacity-0 [@media(pointer:fine)]:group-hover:opacity-100 focus-visible:opacity-100"
          )}
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
