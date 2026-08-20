import Hero from "@/components/home/Hero";
import GenreStrip from "@/components/home/GenreStrip";
import BookShelf from "@/components/book/BookShelf";
import { GENRES } from "@/lib/genres";

export default function Home() {
  return (
    <div>
      <Hero />

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <BookShelf
          title="Trending Now"
          subtitle="What readers are adding to their shelves"
          seeAllHref="/discover"
          q="subject:fiction"
          orderBy="popularity"
          priority
        />
      </div>

      {/* Tinted band breaks the vertical rhythm of stacked shelves. */}
      <div className="bg-surface-sunken">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <BookShelf
            title="Highly Rated"
            subtitle="Top-rated reads across genres readers love"
            seeAllHref="/discover"
            q='subject:"popular fiction"'
            orderBy="rating"
          />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <BookShelf
          title="Recently Published"
          subtitle="New arrivals worth your attention"
          seeAllHref="/discover"
          // Plain `sort=new` returns mostly cover-less records, which the API
          // layer filters out and leaves a near-empty shelf. Scoping to recent
          // years and ordering by readership keeps the rail full and visual.
          q='subject:fiction AND first_publish_year:[2018 TO 2026]'
          orderBy="popularity"
        />

        <GenreStrip />
      </div>

      <div className="bg-surface-sunken">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {GENRES.map((genre) => (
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
