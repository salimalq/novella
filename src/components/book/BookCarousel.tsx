"use client";

import { useRef, useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Book } from "@/lib/types";
import BookCard from "./BookCard";
import { CarouselSkeleton } from "@/components/ui/States";
import { cn } from "@/lib/utils";

interface BookCarouselProps {
  books: Book[];
  loading?: boolean;
  size?: "sm" | "md";
}

export default function BookCarousel({ books, loading, size = "md" }: BookCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateArrows = () => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  useEffect(() => {
    updateArrows();
  }, [books]);

  const scroll = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  if (loading) return <CarouselSkeleton />;

  return (
    <div className="group/carousel relative">
      <div
        ref={scrollerRef}
        onScroll={updateArrows}
        className="scrollbar-none flex gap-4 overflow-x-auto scroll-smooth px-1 py-1"
      >
        {books.map((book) => (
          <BookCard key={book.id} book={book} size={size} />
        ))}
      </div>

      {canScrollLeft && (
        <button
          onClick={() => scroll(-1)}
          aria-label="Scroll left"
          className={cn(
            "absolute left-0 top-1/3 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-surface shadow-lg ring-1 ring-border transition-opacity",
            "opacity-0 group-hover/carousel:opacity-100"
          )}
        >
          <ChevronLeft size={18} />
        </button>
      )}
      {canScrollRight && (
        <button
          onClick={() => scroll(1)}
          aria-label="Scroll right"
          className={cn(
            "absolute right-0 top-1/3 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-surface shadow-lg ring-1 ring-border transition-opacity",
            "opacity-0 group-hover/carousel:opacity-100"
          )}
        >
          <ChevronRight size={18} />
        </button>
      )}
    </div>
  );
}
