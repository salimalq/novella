export interface Book {
  id: string;
  title: string;
  subtitle?: string;
  authors: string[];
  /** Open Library author id, for exact "more by this author" lookups. */
  authorKey: string | null;
  /** Series this title belongs to, when the catalogue records one. */
  series: string | null;
  description: string;
  thumbnail: string | null;
  categories: string[];
  averageRating: number | null;
  ratingsCount: number;
  publishedDate: string | null;
  publisher: string | null;
  pageCount: number | null;
  isbn13: string | null;
  isbn10: string | null;
  language: string | null;
  previewLink: string | null;
  infoLink: string | null;
}

export interface LibraryEntry {
  book: Book;
  addedAt: string;
  read?: boolean;
}

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
  books?: Book[];
  pending?: boolean;
}

export interface ScanCandidate {
  book: Book;
  confidence: "high" | "medium" | "low";
  matchedOn: string;
}

export interface Genre {
  slug: string;
  label: string;
  subject: string;
}
