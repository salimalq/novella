import { Book } from "./types";

const SEARCH_BASE = "https://openlibrary.org/search.json";
const WORKS_BASE = "https://openlibrary.org/works";

const SEARCH_FIELDS =
  "key,title,subtitle,author_name,cover_i,first_publish_year,ratings_average,ratings_count,subject,isbn,publisher,language,number_of_pages_median";

interface OpenLibraryDoc {
  key: string;
  title?: string;
  subtitle?: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
  ratings_average?: number;
  ratings_count?: number;
  subject?: string[];
  isbn?: string[];
  publisher?: string[];
  language?: string[];
  number_of_pages_median?: number;
}

interface OpenLibrarySearchResponse {
  numFound: number;
  docs: OpenLibraryDoc[];
}

function coverUrl(coverId?: number): string | null {
  if (!coverId) return null;
  return `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`;
}

function workId(key: string): string {
  return key.replace("/works/", "");
}

function titleCase(s: string): string {
  return s.replace(/\b\w/g, (c) => c.toUpperCase());
}

function normalize(doc: OpenLibraryDoc): Book {
  const isbn13 = doc.isbn?.find((i) => i.length === 13) ?? null;
  const isbn10 = doc.isbn?.find((i) => i.length === 10) ?? null;

  return {
    id: workId(doc.key),
    title: doc.title ?? "Untitled",
    subtitle: doc.subtitle,
    authors: doc.author_name?.length ? doc.author_name : ["Unknown Author"],
    description: "",
    thumbnail: coverUrl(doc.cover_i),
    categories: Array.from(
      new Set(
        (doc.subject ?? [])
          .filter((s) => s.length < 30 && !/\d/.test(s))
          .slice(0, 4)
          .map(titleCase)
      )
    ),
    averageRating: doc.ratings_average ? Math.round(doc.ratings_average * 10) / 10 : null,
    ratingsCount: doc.ratings_count ?? 0,
    publishedDate: doc.first_publish_year ? String(doc.first_publish_year) : null,
    publisher: doc.publisher?.[0] ?? null,
    pageCount: doc.number_of_pages_median ?? null,
    isbn13,
    isbn10,
    language: doc.language?.[0] ?? null,
    previewLink: `https://openlibrary.org${doc.key}`,
    infoLink: `https://openlibrary.org${doc.key}`,
  };
}

export interface SearchOptions {
  query: string;
  maxResults?: number;
  startIndex?: number;
  orderBy?: "relevance" | "newest" | "rating" | "popularity";
}

const SORT_MAP: Record<string, string> = {
  newest: "new",
  rating: "rating",
  popularity: "want_to_read",
};

export async function searchBooks(options: SearchOptions): Promise<Book[]> {
  const params = new URLSearchParams({
    q: options.query,
    limit: String(options.maxResults ?? 20),
    offset: String(options.startIndex ?? 0),
    fields: SEARCH_FIELDS,
  });
  if (options.orderBy && SORT_MAP[options.orderBy]) {
    params.set("sort", SORT_MAP[options.orderBy]);
  }

  const res = await fetch(`${SEARCH_BASE}?${params.toString()}`, {
    next: { revalidate: 3600 },
    headers: { "User-Agent": "Novella-BookDiscovery/1.0" },
  });

  if (!res.ok) {
    throw new Error(`Open Library search error: ${res.status}`);
  }

  const data: OpenLibrarySearchResponse = await res.json();
  return (data.docs ?? [])
    .filter((d) => d.title && d.cover_i)
    .map(normalize);
}

interface WorkDetail {
  description?: string | { value: string };
}

export async function getWorkDescription(id: string): Promise<string | null> {
  try {
    const res = await fetch(`${WORKS_BASE}/${id}.json`, {
      next: { revalidate: 86400 },
      headers: { "User-Agent": "Novella-BookDiscovery/1.0" },
    });
    if (!res.ok) return null;
    const data: WorkDetail = await res.json();
    if (!data.description) return null;
    return typeof data.description === "string" ? data.description : data.description.value;
  } catch {
    return null;
  }
}
