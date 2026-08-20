import { Book } from "@/lib/types";
import BookCard from "./BookCard";
import { NoResultsState } from "@/components/ui/States";

export default function BookGrid({ books, query }: { books: Book[]; query?: string }) {
  if (books.length === 0) return <NoResultsState query={query} />;

  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {books.map((book, i) => (
        <BookCard key={book.id} book={book} fluid priority={i < 10} />
      ))}
    </div>
  );
}
