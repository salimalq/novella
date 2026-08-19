"use client";

import { useBooks } from "@/hooks/useBooks";
import BookCarousel from "@/components/book/BookCarousel";
import { ErrorState } from "@/components/ui/States";

interface BookSectionProps {
  title: string;
  subtitle?: string;
  q?: string;
  subject?: string;
  orderBy?: "relevance" | "newest" | "rating" | "popularity";
  maxResults?: number;
}

export default function BookSection({ title, subtitle, q, subject, orderBy, maxResults = 14 }: BookSectionProps) {
  const { books, loading, error } = useBooks({ q, subject, orderBy, maxResults });

  return (
    <section className="py-6">
      <div className="mb-4">
        <h2 className="font-display text-xl font-semibold sm:text-2xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {error ? <ErrorState /> : <BookCarousel books={books} loading={loading} />}
    </section>
  );
}
