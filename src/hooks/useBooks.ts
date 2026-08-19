"use client";

import { useEffect, useState } from "react";
import { Book } from "@/lib/types";

interface UseBooksOptions {
  q?: string;
  subject?: string;
  orderBy?: "relevance" | "newest" | "rating" | "popularity";
  maxResults?: number;
}

export function useBooks({ q, subject, orderBy, maxResults = 12 }: UseBooksOptions) {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const key = `${q ?? ""}|${subject ?? ""}|${orderBy ?? ""}|${maxResults}`;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);

    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (subject) params.set("subject", subject);
    if (orderBy) params.set("orderBy", orderBy);
    params.set("maxResults", String(maxResults));

    fetch(`/api/books/search?${params.toString()}`)
      .then((res) => {
        if (!res.ok) throw new Error("failed");
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setBooks(data.books ?? []);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { books, loading, error };
}
