"use client";

import Link from "next/link";
import Image from "next/image";
import { Sparkles, ScanLine, ArrowRight } from "lucide-react";
import { useBooks } from "@/hooks/useBooks";
import { useModalStore } from "@/store/modal-store";
import SearchBar from "@/components/layout/SearchBar";
import { cn } from "@/lib/utils";

export default function Hero() {
  // Stable query (no Math.random during render). Ordered by rating rather than
  // popularity so the hero doesn't duplicate the "Trending Now" shelf below it.
  const { books, loading } = useBooks({
    q: "subject:fiction",
    orderBy: "rating",
    maxResults: 12,
  });
  const openModal = useModalStore((s) => s.open);
  const covers = books.filter((b) => b.thumbnail).slice(0, 6);

  return (
    <section className="paper-grain relative overflow-hidden border-b border-border">
      {/* Soft warm wash behind the hero, fading into the page. The drift is
          slow enough to read as light shifting rather than as an animation. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-accent-soft/55 via-accent-soft/10 to-transparent"
      />
      <div
        aria-hidden="true"
        className="animate-drift pointer-events-none absolute -left-1/4 -top-1/2 h-[120%] w-[80%] rounded-full bg-secondary-soft/25 blur-3xl"
      />

      <div className="shell relative grid grid-cols-1 items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-24">
        {/* Staggered so the eye lands on the headline, then the search field. */}
        <div>
          <span className="animate-card-in mb-5 inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-micro font-medium tracking-wide text-accent shadow-e1">
            <Sparkles size={12} /> Powered by an AI reading companion
          </span>

          <h1
            className="animate-card-in font-display text-display-sm font-semibold tracking-tight text-balance sm:text-display lg:text-display-lg"
            style={{ animationDelay: "0.06s" }}
          >
            Find your next
            <span className="text-accent"> great read.</span>
          </h1>

          <p
            className="animate-card-in mt-5 max-w-md text-lede text-muted text-pretty"
            style={{ animationDelay: "0.12s" }}
          >
            Search millions of titles, follow your curiosity through genres, and keep every book you
            love in one library.
          </p>

          {/* Search is the primary action — present at every breakpoint, not just desktop. */}
          <div className="animate-card-in mt-7 max-w-xl" style={{ animationDelay: "0.18s" }}>
            <SearchBar size="lg" placeholder="Title, author, or genre…" />
          </div>

          <div
            className="animate-card-in mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-meta"
            style={{ animationDelay: "0.24s" }}
          >
            <Link
              href="/ai"
              className="group -my-1 inline-flex items-center gap-1.5 rounded-sm py-1 font-medium text-muted transition-colors hover:text-accent"
            >
              <Sparkles size={14} className="text-accent" />
              Ask the AI librarian
            </Link>
            <Link
              href="/ai"
              className="group -my-1 inline-flex items-center gap-1.5 rounded-sm py-1 font-medium text-muted transition-colors hover:text-accent"
            >
              <ScanLine size={14} className="text-accent" />
              Scan a cover
            </Link>
            <Link
              href="/discover"
              className="group -my-1 inline-flex items-center gap-1.5 rounded-sm py-1 font-medium text-muted transition-colors hover:text-accent"
            >
              Browse everything
              <ArrowRight
                size={14}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>

        {/* Staggered shelf — auto-height so covers are never clipped. */}
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="grid grid-cols-3 gap-3 pb-8 sm:gap-4">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className={cn("aspect-[2/3] rounded-md animate-shimmer", i % 3 === 1 && "mt-7")}
                  />
                ))
              : covers.map((book, i) => (
                  <button
                    key={book.id}
                    onClick={() => openModal(book)}
                    aria-label={`${book.title} by ${book.authors.join(", ")}. View details.`}
                    style={{ animationDelay: `${0.12 + i * 0.05}s` }}
                    className={cn(
                      "animate-card-in group relative aspect-[2/3] cursor-pointer overflow-hidden rounded-md bg-surface-raised",
                      "shadow-e2 ring-1 ring-black/[0.08] dark:ring-white/[0.06]",
                      "transition-[transform,box-shadow] duration-300 ease-out",
                      "hover:z-10 hover:-translate-y-2 hover:shadow-e3",
                      // Margin, not translate — the entrance keyframe resets
                      // transform, which would otherwise wipe this offset out.
                      i % 3 === 1 && "mt-7"
                    )}
                  >
                    {book.thumbnail && (
                      <Image
                        src={book.thumbnail}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 33vw, 180px"
                        priority={i < 3}
                        className="object-cover"
                      />
                    )}
                    {/* Light catches the jacket as it lifts. */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-white/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <div className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-gradient-to-r from-black/25 to-transparent" />
                  </button>
                ))}
          </div>
        </div>
      </div>
    </section>
  );
}
