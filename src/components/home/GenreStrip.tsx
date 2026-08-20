import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { GENRES } from "@/lib/genres";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";

/**
 * A visual and functional break between the curated shelves and the long run
 * of genre shelves — also the fastest route into a specific genre.
 *
 * Cards rather than the pill row this used to be: twelve pills wrapped into a
 * ragged block that read as leftover tags, while a grid gives each genre equal
 * weight and a target big enough to hit on a phone.
 */
export default function GenreStrip() {
  return (
    <section className="py-11 sm:py-14">
      <Reveal>
        <SectionHeading
          eyebrow="Browse"
          title="Find your corner of the shelf"
          subtitle="Twelve rooms to wander through."
        />

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          {GENRES.map((genre) => (
            <Link
              key={genre.slug}
              href={`/discover?genre=${genre.slug}`}
              className="group relative flex items-center justify-between gap-2 overflow-hidden rounded-md border border-border bg-surface px-4 py-3.5 shadow-e1 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-e2"
            >
              {/* Wash rises from the bottom edge on hover — the card warms
                  rather than recolouring, which would fight the palette. */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-accent-soft/70 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
              <span className="relative font-display text-meta font-semibold leading-snug text-foreground transition-colors group-hover:text-accent">
                {genre.label}
              </span>
              <ArrowUpRight
                size={15}
                className="relative shrink-0 text-muted opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0.5 group-hover:text-accent group-hover:opacity-100"
              />
            </Link>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
