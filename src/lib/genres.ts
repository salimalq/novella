import { Genre } from "./types";

export const GENRES: Genre[] = [
  { slug: "mystery", label: "Mystery", subject: "mystery" },
  { slug: "horror", label: "Horror", subject: "horror" },
  { slug: "romance", label: "Romance", subject: "romance" },
  { slug: "fantasy", label: "Fantasy", subject: "fantasy" },
  { slug: "science-fiction", label: "Science Fiction", subject: "science fiction" },
  { slug: "thriller", label: "Thriller", subject: "thriller" },
  { slug: "adventure", label: "Adventure", subject: "adventure" },
  { slug: "historical-fiction", label: "Historical Fiction", subject: "historical fiction" },
  { slug: "comedy", label: "Comedy", subject: "humor" },
  { slug: "young-adult", label: "Young Adult", subject: "young adult fiction" },
  { slug: "biography", label: "Biography", subject: "biography" },
  { slug: "non-fiction", label: "Non-Fiction", subject: "non-fiction" },
];

export function genreBySlug(slug: string): Genre | undefined {
  return GENRES.find((g) => g.slug === slug);
}
