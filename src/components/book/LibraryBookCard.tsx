"use client";

import Image from "next/image";
import { BookOpen, Trash2, CheckCircle2, Circle, ArrowRightCircle } from "lucide-react";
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

export default function LibraryBookCard({ entry, variant, onRemove, onToggleRead, onMove }: LibraryBookCardProps) {
  const { book, read } = entry;
  const open = useModalStore((s) => s.open);

  return (
    <div className="group relative">
      <button onClick={() => open(book)} className="block w-full text-left cursor-pointer">
        <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-surface-raised shadow-sm ring-1 ring-black/5 transition-shadow group-hover:shadow-lg">
          {book.thumbnail ? (
            <Image
              src={book.thumbnail}
              alt={book.title}
              fill
              sizes="200px"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-accent-soft">
              <BookOpen size={22} className="text-accent" strokeWidth={1.5} />
            </div>
          )}
          {variant === "my-books" && read && (
            <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-accent-foreground">
              <CheckCircle2 size={11} /> Read
            </span>
          )}
        </div>
        <div className="mt-2.5">
          <h3 className="line-clamp-2 font-display text-sm font-medium leading-snug">{book.title}</h3>
          <p className="mt-0.5 line-clamp-1 text-xs text-muted">{book.authors.join(", ")}</p>
          <div className="mt-1">
            <RatingStars rating={book.averageRating} showCount={false} />
          </div>
        </div>
      </button>

      <div className="mt-2 flex items-center gap-1.5">
        {variant === "my-books" && onToggleRead && (
          <button
            onClick={() => onToggleRead(book.id)}
            className={cn(
              "flex flex-1 items-center justify-center gap-1 rounded-full py-1.5 text-xs font-medium transition-colors",
              read ? "bg-secondary-soft text-secondary" : "bg-surface-raised text-muted hover:text-foreground"
            )}
          >
            {read ? <CheckCircle2 size={13} /> : <Circle size={13} />}
            {read ? "Read" : "Mark read"}
          </button>
        )}
        {variant === "want-to-read" && onMove && (
          <button
            onClick={() => onMove(book.id)}
            className="flex flex-1 items-center justify-center gap-1 rounded-full bg-accent-soft py-1.5 text-xs font-medium text-accent transition-colors hover:brightness-95"
          >
            <ArrowRightCircle size={13} /> Move to My Books
          </button>
        )}
        <button
          onClick={() => onRemove(book.id)}
          aria-label="Remove"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted hover:bg-danger/10 hover:text-danger"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
