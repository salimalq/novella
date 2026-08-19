import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Assistant — Novella",
  description: "Chat with an AI reading companion or scan a book cover to identify it.",
};

export default function AILayout({ children }: LayoutProps<"/ai">) {
  return children;
}
