import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Discover — Novella",
  description: "Explore books by popularity, rating, genre, and new releases.",
};

export default function DiscoverLayout({ children }: LayoutProps<"/discover">) {
  return children;
}
