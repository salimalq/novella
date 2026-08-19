import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Want to Read — Novella",
  description: "Your reading queue — save books now, read them later.",
};

export default function WantToReadLayout({ children }: LayoutProps<"/want-to-read">) {
  return children;
}
