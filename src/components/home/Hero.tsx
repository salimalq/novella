"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { useBooks } from "@/hooks/useBooks";
import { useModalStore } from "@/store/modal-store";

const FEATURE_QUERIES = [
  "subject:fantasy",
  "subject:mystery",
  'subject:"science fiction"',
  "subject:romance",
  "subject:classics",
  "subject:thriller",
];

export default function Hero() {
  const { books } = useBooks({
    q: FEATURE_QUERIES[Math.floor(Math.random() * FEATURE_QUERIES.length) % FEATURE_QUERIES.length],
    orderBy: "relevance",
    maxResults: 8,
  });
  const openModal = useModalStore((s) => s.open);
  const covers = books.filter((b) => b.thumbnail).slice(0, 6);

  return (
    <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-accent-soft/40 to-transparent">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:py-28">
        <div className="animate-fade-in-up">
          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-medium text-accent shadow-sm ring-1 ring-border">
            <Sparkles size={13} /> Powered by an AI reading companion
          </span>
          <h1 className="font-display text-4xl font-semibold leading-[1.1] text-balance sm:text-5xl lg:text-6xl">
            Find your next
            <span className="text-accent"> great read.</span>
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted sm:text-lg">
            Discover books by mood, genre, or gut feeling. Search millions of titles, get
            recommendations tailored to you, and build a library worth keeping.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/discover"
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-medium text-accent-foreground shadow-md transition-transform hover:scale-[1.02]"
            >
              Start exploring <ArrowRight size={16} />
            </Link>
            <Link
              href="/ai"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-6 py-3 text-sm font-medium transition-colors hover:bg-surface-raised"
            >
              <Sparkles size={15} className="text-accent" /> Ask the AI
            </Link>
          </div>
        </div>

        <div className="relative mx-auto grid h-72 w-full max-w-md grid-cols-3 gap-3 sm:h-96">
          {covers.map((book, i) => (
            <motion.button
              key={book.id}
              onClick={() => openModal(book)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, type: "spring", stiffness: 200, damping: 20 }}
              whileHover={{ y: -8, rotate: 0, zIndex: 10 }}
              className="relative overflow-hidden rounded-lg shadow-xl ring-1 ring-black/10"
              style={{
                gridColumn: (i % 3) + 1,
                marginTop: i % 2 === 0 ? "0" : "2.5rem",
                transform: `rotate(${(i % 2 === 0 ? -1 : 1) * (2 + i)}deg)`,
              }}
            >
              {book.thumbnail && (
                <Image src={book.thumbnail} alt={book.title} fill sizes="140px" className="object-cover" />
              )}
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
