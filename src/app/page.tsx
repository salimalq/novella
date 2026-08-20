import Hero from "@/components/home/Hero";
import Spotlight from "@/components/home/Spotlight";
import AIBand from "@/components/home/AIBand";
import GenreStrip from "@/components/home/GenreStrip";
import BookShelf from "@/components/book/BookShelf";
import { GENRES } from "@/lib/genres";

/**
 * The page alternates deliberately: rail, full-bleed band, rail, band. Stacked
 * shelves alone gave every section the same silhouette, and by the fourth one
 * the reader was scrolling past rather than reading. The bands are also where
 * the two things a shelf cannot show — a synopsis, and what the AI is for —
 * get their say.
 */
export default function Home() {
  // The genre run is the page's tail. Six is enough to signal breadth; the
  // remaining six were below the point where anyone was still scrolling, and
  // each one costs a request.
  const tailGenres = GENRES.slice(0, 6);

  return (
    <div>
      <Hero />

      <div className="shell">
        <BookShelf
          eyebrow="Right now"
          title="Trending Now"
          subtitle="What readers are adding to their shelves"
          seeAllHref="/discover"
          q="subject:fiction"
          orderBy="popularity"
          priority
        />
      </div>

      <Spotlight />

      <div className="shell">
        <BookShelf
          eyebrow="Consistently loved"
          title="Highly Rated"
          subtitle="Top-rated reads across genres readers love"
          seeAllHref="/discover?sort=rating"
          q='subject:"popular fiction"'
          orderBy="rating"
        />

        <BookShelf
          eyebrow="Just arrived"
          title="Recently Published"
          subtitle="New arrivals worth your attention"
          seeAllHref="/discover?sort=newest"
          // Plain `sort=new` returns mostly cover-less records, which the API
          // layer filters out and leaves a near-empty shelf. Scoping to recent
          // years and ordering by readership keeps the rail full and visual.
          q="subject:fiction AND first_publish_year:[2018 TO 2026]"
          orderBy="popularity"
        />

        <GenreStrip />
      </div>

      <AIBand />

      <div className="paper-grain bg-surface-sunken">
        <div className="shell">
          {tailGenres.map((genre) => (
            <BookShelf
              key={genre.slug}
              title={genre.label}
              seeAllHref={`/discover?genre=${genre.slug}`}
              subject={genre.subject}
              hideWhenEmpty
            />
          ))}
        </div>
      </div>
    </div>
  );
}
