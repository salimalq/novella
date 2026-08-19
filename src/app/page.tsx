import Hero from "@/components/home/Hero";
import BookSection from "@/components/home/BookSection";
import GenreSection from "@/components/book/GenreSection";
import { GENRES } from "@/lib/genres";

export default function Home() {
  return (
    <div>
      <Hero />
      <div className="mx-auto max-w-7xl divide-y divide-border px-4 sm:px-6">
        <BookSection
          title="Trending Now"
          subtitle="What readers are adding to their shelves"
          q="subject:fiction"
          orderBy="popularity"
        />
        <BookSection
          title="Recommended for You"
          subtitle="Top-rated reads across genres readers love"
          q='subject:"popular fiction"'
          orderBy="rating"
        />
        <BookSection
          title="Recently Added"
          subtitle="Freshly published titles"
          q="subject:fiction"
          orderBy="newest"
        />
        {GENRES.map((genre) => (
          <GenreSection key={genre.slug} genre={genre} />
        ))}
      </div>
      <div className="h-10" />
    </div>
  );
}
