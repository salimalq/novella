import Link from "next/link";
import { BookHeart, Sparkles, ScanLine, ArrowUp } from "lucide-react";
import { GENRES } from "@/lib/genres";

const BROWSE = [
  { href: "/discover", label: "Discover" },
  { href: "/discover?sort=rating", label: "Top rated" },
  { href: "/discover?sort=newest", label: "New arrivals" },
];

const LIBRARY = [
  { href: "/my-books", label: "My Books" },
  { href: "/want-to-read", label: "Want to Read" },
  { href: "/settings", label: "Settings" },
];

/**
 * The site previously ended on whatever the last shelf happened to be, which
 * read as a page that had been cut off rather than one that had finished.
 * Kept to link columns and a colophon — there is nothing here to sign up for,
 * so inventing a newsletter block would be furniture, not function.
 */
export default function Footer() {
  // Six is enough to signal breadth without turning the footer into a sitemap.
  const genres = GENRES.slice(0, 6);

  return (
    <footer className="paper-grain mt-4 border-t border-border bg-surface-sunken">
      <div className="shell py-12 sm:py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)] lg:gap-8">
          <div className="max-w-xs">
            <Link href="/" className="inline-flex items-center gap-2 rounded-sm">
              <BookHeart size={21} className="text-accent" strokeWidth={2} />
              <span className="font-display text-h3 font-semibold tracking-tight">Novella</span>
            </Link>
            <p className="mt-3 text-meta leading-relaxed text-muted text-pretty">
              A quieter way to find your next book — search the catalogue, follow a genre, and keep
              everything you love on one shelf.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/ai"
                className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-2.5 py-1.5 text-micro font-medium text-muted shadow-e1 transition-colors hover:border-accent/40 hover:text-accent"
              >
                <Sparkles size={12} className="text-accent" />
                Ask the AI
              </Link>
              <Link
                href="/ai"
                className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-2.5 py-1.5 text-micro font-medium text-muted shadow-e1 transition-colors hover:border-accent/40 hover:text-accent"
              >
                <ScanLine size={12} className="text-accent" />
                Scan a cover
              </Link>
            </div>
          </div>

          <FooterColumn title="Browse" links={BROWSE} />
          <FooterColumn title="Your library" links={LIBRARY} />
          <FooterColumn
            title="Genres"
            links={genres.map((g) => ({ href: `/discover?genre=${g.slug}`, label: g.label }))}
          />
        </div>

        <div className="mt-11 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-micro text-muted">
            Book data from the Open Library catalogue. Built as a demonstration project.
          </p>
          {/* The home page runs long. A plain anchor rather than a scroll
              handler, so it works before hydration and honours the
              reduced-motion override on html scroll-behavior. */}
          <a
            href="#main"
            className="group inline-flex items-center gap-1.5 rounded-sm py-1 text-micro font-medium text-muted transition-colors hover:text-accent"
          >
            <ArrowUp
              size={13}
              className="transition-transform duration-200 group-hover:-translate-y-0.5"
            />
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h2 className="eyebrow mb-3.5">{title}</h2>
      <ul className="flex flex-col gap-1">
        {links.map((link) => (
          <li key={link.href + link.label}>
            <Link
              href={link.href}
              className="inline-block rounded-sm py-1 text-meta text-muted transition-colors hover:text-accent"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
