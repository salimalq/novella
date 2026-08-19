"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Genre } from "@/lib/types";
import { useBooks } from "@/hooks/useBooks";
import BookCarousel from "./BookCarousel";

export default function GenreSection({ genre }: { genre: Genre }) {
  const { books, loading, error } = useBooks({ subject: genre.subject, maxResults: 14 });

  if (error || (!loading && books.length === 0)) return null;

  return (
    <section className="py-6">
      <div className="mb-4 flex items-end justify-between">
        <h2 className="font-display text-xl font-semibold sm:text-2xl">{genre.label}</h2>
        <Link
          href={`/discover?genre=${genre.slug}`}
          className="flex items-center gap-1 text-sm font-medium text-muted hover:text-accent"
        >
          See all <ArrowRight size={14} />
        </Link>
      </div>
      <BookCarousel books={books} loading={loading} />
    </section>
  );
}
