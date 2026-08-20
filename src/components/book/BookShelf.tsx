"use client";

import { useBooks } from "@/hooks/useBooks";
import BookCarousel from "./BookCarousel";
import { ErrorState } from "@/components/ui/States";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";

interface BookShelfProps {
  title: string;
  subtitle?: string;
  /** Small-caps label above the title, naming the kind of shelf. */
  eyebrow?: string;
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
  eyebrow,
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
    <section className={cn("py-11 sm:py-14", className)}>
      <Reveal>
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          subtitle={subtitle}
          seeAllHref={seeAllHref}
        />

        {error ? (
          <ErrorState />
        ) : (
          <BookCarousel books={books} loading={loading} priority={priority} />
        )}
      </Reveal>
    </section>
  );
}
