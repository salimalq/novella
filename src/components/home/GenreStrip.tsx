import Link from "next/link";
import { GENRES } from "@/lib/genres";

/**
 * A visual and functional break between the curated shelves and the long
 * run of genre shelves — also the fastest route into a specific genre.
 */
export default function GenreStrip() {
  return (
    <section className="py-9 sm:py-11">
      <h2 className="font-display text-h2 font-semibold tracking-tight">Browse by genre</h2>
      <p className="mt-1 text-meta text-muted">Twelve shelves to wander through.</p>

      <div className="mt-5 flex flex-wrap gap-2.5">
        {GENRES.map((genre) => (
          <Link
            key={genre.slug}
            href={`/discover?genre=${genre.slug}`}
            className="rounded-md border border-border bg-surface px-4 py-2.5 text-meta font-medium text-foreground shadow-e1 transition-[transform,color,border-color] duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:text-accent"
          >
            {genre.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
