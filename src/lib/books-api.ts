import { Book } from "./types";

const SEARCH_BASE = "https://openlibrary.org/search.json";
const WORKS_BASE = "https://openlibrary.org/works";

const SEARCH_FIELDS =
  "key,title,subtitle,author_name,author_key,cover_i,first_publish_year,ratings_average,ratings_count,subject,isbn,publisher,language,number_of_pages_median,series";

interface OpenLibraryDoc {
  key: string;
  title?: string;
  subtitle?: string;
  author_name?: string[];
  author_key?: string[];
  cover_i?: number;
  series?: string[];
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
    authorKey: doc.author_key?.[0] ?? null,
    // Open Library repeats the series across editions with varying suffixes
    // ("Dune", "Dune #1", "Dune Saga"); the first entry is the cleanest.
    series: doc.series?.[0] ?? null,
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

/** Upstream is slow enough on sorted queries to need a ceiling of its own. */
const UPSTREAM_TIMEOUT_MS = 8000;

function buildSearchUrl(options: SearchOptions, withSort: boolean): string {
  const params = new URLSearchParams({
    q: options.query,
    limit: String(options.maxResults ?? 20),
    offset: String(options.startIndex ?? 0),
    fields: SEARCH_FIELDS,
  });
  if (withSort && options.orderBy && SORT_MAP[options.orderBy]) {
    params.set("sort", SORT_MAP[options.orderBy]);
  }
  return `${SEARCH_BASE}?${params.toString()}`;
}

async function fetchDocs(url: string): Promise<OpenLibraryDoc[]> {
  const res = await fetch(url, {
    next: { revalidate: 3600 },
    headers: { "User-Agent": "Novella-BookDiscovery/1.0" },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`Open Library search error: ${res.status}`);
  }
  const data: OpenLibrarySearchResponse = await res.json();
  return data.docs ?? [];
}

/**
 * Open Library serves `sort=rating` from a far more expensive code path than
 * an unsorted query, and on a cold cache it routinely times out or 500s —
 * `subject:fiction` sorted by rating fails above a handful of results while
 * the same query unsorted returns forty without complaint.
 *
 * Throwing there meant an entire shelf, or the featured band, silently
 * vanished from the page. Ordering is a preference; having books at all is
 * not, so a failed sorted query retries once without the sort and the caller
 * gets slightly-less-ideally-ordered results instead of nothing.
 */
export async function searchBooks(options: SearchOptions): Promise<Book[]> {
  const sorted = Boolean(options.orderBy && SORT_MAP[options.orderBy]);

  let docs: OpenLibraryDoc[];
  try {
    docs = await fetchDocs(buildSearchUrl(options, sorted));
  } catch (err) {
    if (!sorted) throw err;
    docs = await fetchDocs(buildSearchUrl(options, false));
  }

  return docs.filter((d) => d.title && d.cover_i).map(normalize);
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

export interface RelatedBooks {
  /** Other entries in the same series, in publication order. */
  series: Book[];
  seriesName: string | null;
  /** Other works by the same author, excluding the series above. */
  byAuthor: Book[];
  /** Same-subject titles by other authors. */
  similar: Book[];
}

/** Open Library escapes poorly; quotes and colons break the Solr query. */
function quote(value: string): string {
  return `"${value.replace(/["\:]/g, " ").trim()}"`;
}

/** Words that carry no identity, so can't imply two titles are related. */
const STOPWORDS = new Set([
  "the", "and", "for", "with", "from", "into", "book", "novel", "vol", "volume",
  "part", "complete", "collection", "edition", "series", "tale", "tales",
  "story", "stories", "new", "his", "her", "their", "this", "that", "trilogy",
]);

/**
 * Distinctive words in a title. Short words and generic ones are dropped
 * because "The Girl on the Train" and "The Girl Before" are not a series, but
 * "Dune" and "Children of Dune" are.
 */
function titleTokens(title: string): Set<string> {
  return new Set(
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3 && !STOPWORDS.has(w))
  );
}

function sharesToken(tokens: Set<string>, title: string): boolean {
  for (const w of titleTokens(title)) if (tokens.has(w)) return true;
  return false;
}

/**
 * Boxed sets, omnibuses and "books 1-7" bundles share every distinctive word
 * with the series they collect, so they sail through the token match and then
 * dominate the shelf. A reader looking for book two does not want the slipcase.
 */
const OMNIBUS =
  /\b(box(ed)?\s*set|omnibus|anthology|complete\s+(series|collection|novels?)|collection|tomes?)\b|\(series\)|\b\d+\s*books?\b|\bbooks?\s*\d+\s*[-\u2013]\s*\d+|\b\d+\s*[-\u2013]\s*\d+\s*$/i;

function isOmnibus(title: string): boolean {
  // Three or more comma-separated clauses is a contents list, not a title:
  // "Dune, Dune Messiah, Children of Dune".
  return OMNIBUS.test(title) || (title.match(/,/g) ?? []).length >= 2;
}

/** Collapses editions and reissues of one work onto a single key. */
function normalizeTitle(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/**
 * Sequels are numbered inconsistently or not at all — "Dune Messiah",
 * "Dune: Book Two", "Children of Dune (Dune #3)". First publication year gets
 * reading order right far more often than parsing a number out of the title.
 */
function byYear(a: Book, b: Book): number {
  return Number(a.publishedDate ?? 0) - Number(b.publishedDate ?? 0);
}

/**
 * Two lookups run concurrently and each may fail on its own: a reader who came
 * for "more by this author" should still get it when the subject lookup times
 * out, hence `allSettled` rather than `all`.
 *
 * The series shelf is derived from the author's own catalogue rather than the
 * `series` field — Open Library exposes that field but leaves it empty for the
 * overwhelming majority of works, including every Dune novel. Sequels share a
 * distinctive word with the title far more reliably than they carry series
 * metadata, so that is what we match on.
 */
export async function getRelatedBooks(book: Book, limit = 12): Promise<RelatedBooks> {
  const author = book.authors[0];
  const subject = book.categories[0];
  const hasAuthor = Boolean(author) && author !== "Unknown Author";

  const [authorRes, subjectRes] = await Promise.allSettled([
    hasAuthor
      ? searchBooks({
          // author_key is an exact id; the name is a fuzzy match that pulls in
          // anthologies and translators, so prefer the key when we have one.
          query: book.authorKey ? `author_key:${book.authorKey}` : `author:${quote(author)}`,
          maxResults: 40,
          orderBy: "popularity",
        })
      : Promise.resolve([]),
    subject
      ? searchBooks({ query: `subject:${quote(subject)}`, maxResults: limit + 12, orderBy: "popularity" })
      : Promise.resolve([]),
  ]);

  const pick = (r: PromiseSettledResult<Book[]>): Book[] => (r.status === "fulfilled" ? r.value : []);

  // The book being viewed must never appear in its own related shelves, and
  // nothing should appear in two of them.
  const seen = new Set<string>([book.id]);
  // Open Library files translations and reissues as separate works, so the
  // book being viewed reliably reappears in its own series shelf under another
  // id. Matching on the normalised title catches those too.
  const seenTitles: string[] = [normalizeTitle(book.title)];

  // Editions differ by suffix more often than by name — "…Deathly Hallows",
  // "…Deathly Hallows 2 2", "…Deathly Hallows book 7". Prefix matching folds
  // those together where an equality check leaves the shelf full of one book.
  const isDuplicateTitle = (key: string) =>
    seenTitles.some(
      (t) => t === key || ((t.startsWith(key) || key.startsWith(t)) && Math.min(t.length, key.length) >= 10)
    );

  const take = (books: Book[], n: number, extra?: (b: Book) => boolean) => {
    const out: Book[] = [];
    for (const b of books) {
      if (out.length >= n) break;
      const key = normalizeTitle(b.title);
      if (seen.has(b.id) || isDuplicateTitle(key) || !b.thumbnail) continue;
      if (extra && !extra(b)) continue;
      seen.add(b.id);
      seenTitles.push(key);
      out.push(b);
    }
    return out;
  };

  const authorWorks = pick(authorRes);
  const tokens = titleTokens(book.title);

  // Series first, so the shared titles land there rather than in "more by".
  const series = take(
    authorWorks.filter((b) => sharesToken(tokens, b.title) && !isOmnibus(b.title)).sort(byYear),
    limit
  );
  const byAuthor = take(authorWorks, limit);
  const similar = take(pick(subjectRes), limit, (b) => b.authors[0] !== author);

  return {
    // One stray match isn't a series; it's a reissue or a boxed set.
    series: series.length >= 2 ? series : [],
    seriesName: book.series,
    byAuthor,
    similar,
  };
}
