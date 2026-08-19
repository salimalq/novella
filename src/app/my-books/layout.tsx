import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Books — Novella",
  description: "Your personal library of books you've added and read.",
};

export default function MyBooksLayout({ children }: LayoutProps<"/my-books">) {
  return children;
}
