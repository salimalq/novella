import { Book } from "./types";

type QueryableBook = Pick<Book, "isbn13" | "isbn10" | "title" | "authors">;

function query(book: QueryableBook): string {
  const isbn = book.isbn13 ?? book.isbn10;
  return isbn ?? `${book.title} ${book.authors[0] ?? ""}`.trim();
}

/**
 * Legitimate retailer *search* URLs, built from the book's own data.
 * Used as the fallback link whenever a provider can't resolve a direct
 * product page (no API access, or the lookup didn't match) — never a
 * fabricated product URL.
 */
export function amazonSearchUrl(book: QueryableBook): string {
  return `https://www.amazon.com/s?k=${encodeURIComponent(query(book))}&i=stripbooks`;
}

export function barnesNobleSearchUrl(book: QueryableBook): string {
  return `https://www.barnesandnoble.com/s/${encodeURIComponent(query(book))}`;
}

export function bookshopSearchUrl(book: QueryableBook): string {
  return `https://bookshop.org/search?keywords=${encodeURIComponent(query(book))}`;
}
