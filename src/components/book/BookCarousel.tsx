"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Book } from "@/lib/types";
import BookCard from "./BookCard";
import { CarouselSkeleton } from "@/components/ui/States";
import { cn } from "@/lib/utils";

interface BookCarouselProps {
  books: Book[];
  loading?: boolean;
  size?: "sm" | "md";
  /** Covers in the first shelf are above the fold and load eagerly. */
  priority?: boolean;
}

export default function BookCarousel({ books, loading, size = "md", priority = false }: BookCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateArrows = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateArrows();
    const el = scrollerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(updateArrows);
    observer.observe(el);
    return () => observer.disconnect();
  }, [books, updateArrows]);

  const scroll = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  if (loading) return <CarouselSkeleton size={size} />;
  if (books.length === 0) return null;

  return (
    <div className="group/shelf relative">
      <div
        ref={scrollerRef}
        onScroll={updateArrows}
        className={cn(
          "scrollbar-none flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-2",
          // Trailing fade signals "there's more" without needing hover.
          canScrollRight ? "shelf-fade" : "shelf-fade-none"
        )}
      >
        {books.map((book, i) => (
          <BookCard
            key={book.id}
            book={book}
            size={size}
            priority={priority && i < 6}
            className="snap-start"
          />
        ))}
      </div>

      <ShelfArrow direction="left" visible={canScrollLeft} onClick={() => scroll(-1)} />
      <ShelfArrow direction="right" visible={canScrollRight} onClick={() => scroll(1)} />
    </div>
  );
}

function ShelfArrow({
  direction,
  visible,
  onClick,
}: {
  direction: "left" | "right";
  visible: boolean;
  onClick: () => void;
}) {
  if (!visible) return null;
  const isLeft = direction === "left";
  return (
    <button
      onClick={onClick}
      aria-label={isLeft ? "Scroll shelf left" : "Scroll shelf right"}
      tabIndex={-1}
      className={cn(
        "absolute top-[34%] hidden h-10 w-10 -translate-y-1/2 items-center justify-center",
        "rounded-full border border-border bg-surface/95 text-foreground shadow-e2 backdrop-blur",
        "transition-all duration-200 hover:scale-105 hover:bg-surface",
        // Only on precise pointers — touch users scroll directly.
        "[@media(pointer:fine)]:flex",
        "opacity-0 group-hover/shelf:opacity-100 focus-visible:opacity-100",
        isLeft ? "-left-3" : "-right-3"
      )}
    >
      {isLeft ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
    </button>
  );
}
