"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useBooks } from "@/hooks/useBooks";
import BookCarousel from "./BookCarousel";
import { ErrorState } from "@/components/ui/States";
import { cn } from "@/lib/utils";

interface BookShelfProps {
  title: string;
  subtitle?: string;
  /** Renders a "See all" affordance in the shelf header. */
  seeAllHref?: string;
  q?: string;
  subject?: string;
  orderBy?: "relevance" | "newest" | "rating" | "popularity";
  maxResults?: number;
  /** Genre shelves disappear rather than showing an empty rail. */
  hideWhenEmpty?: boolean;
  priority?: boolean;
  className?: string;
}

/**
 * The single shelf primitive used for every horizontal book rail on the site
 * (curated rows and genre rows alike), so headers, spacing, scroll affordance
 * and error handling stay identical everywhere.
 */
export default function BookShelf({
  title,
  subtitle,
  seeAllHref,
  q,
  subject,
  orderBy,
  maxResults = 14,
  hideWhenEmpty = false,
  priority = false,
  className,
}: BookShelfProps) {
  const { books, loading, error } = useBooks({ q, subject, orderBy, maxResults });

  if (hideWhenEmpty && (error || (!loading && books.length === 0))) return null;

  return (
    <section className={cn("py-9 sm:py-11", className)}>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-h2 font-semibold tracking-tight">{title}</h2>
          {subtitle && <p className="mt-1 text-meta text-muted">{subtitle}</p>}
        </div>
        {seeAllHref && (
          <Link
            href={seeAllHref}
            className="group/all flex shrink-0 items-center gap-1.5 rounded-sm text-meta font-medium text-muted transition-colors hover:text-accent"
          >
            See all
            <ArrowRight size={14} className="transition-transform duration-200 group-hover/all:translate-x-0.5" />
          </Link>
        )}
      </div>

      {error ? (
        <ErrorState />
      ) : (
        <BookCarousel books={books} loading={loading} priority={priority} />
      )}
    </section>
  );
}
