import { Book } from "@/lib/types";
import BookCard from "./BookCard";
import { NoResultsState } from "@/components/ui/States";

export default function BookGrid({ books, query }: { books: Book[]; query?: string }) {
  if (books.length === 0) return <NoResultsState query={query} />;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-9">
      {books.map((book) => (
        <BookCard key={book.id} book={book} className="w-full" />
      ))}
    </div>
  );
}
