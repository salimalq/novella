import { Book } from "@/lib/types";
import BookCard from "./BookCard";
import { NoResultsState } from "@/components/ui/States";
import { staggerDelay } from "@/lib/motion";

export default function BookGrid({ books, query }: { books: Book[]; query?: string }) {
  if (books.length === 0) return <NoResultsState query={query} />;

  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {books.map((book, i) => (
        // Keyed by id, so appending a page animates only the new cards in —
        // already-rendered cards keep their DOM node and stay put.
        <div
          key={book.id}
          className="animate-card-in"
          style={{ animationDelay: `${staggerDelay(i)}s` }}
        >
          <BookCard book={book} fluid priority={i < 10} />
        </div>
      ))}
    </div>
  );
}
