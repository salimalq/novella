"use client";

import { Flame, Star, Sparkles, Clock, LayoutGrid } from "lucide-react";
import { GENRES } from "@/lib/genres";
import { cn } from "@/lib/utils";

export type DiscoverSort = "relevance" | "popularity" | "rating" | "newest" | "title";

const SORTS: { value: DiscoverSort; label: string; icon: React.ReactNode }[] = [
  { value: "popularity", label: "Popularity", icon: <Flame size={14} /> },
  { value: "rating", label: "Top Rated", icon: <Star size={14} /> },
  { value: "newest", label: "New Releases", icon: <Clock size={14} /> },
  { value: "relevance", label: "Relevance", icon: <Sparkles size={14} /> },
];

interface FiltersProps {
  sort: DiscoverSort;
  genre: string;
  onSortChange: (v: DiscoverSort) => void;
  onGenreChange: (v: string) => void;
}

export default function Filters({ sort, genre, onSortChange, onGenreChange }: FiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="scrollbar-none flex items-center gap-2 overflow-x-auto">
        {SORTS.map((s) => (
          <button
            key={s.value}
            onClick={() => onSortChange(s.value)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
              sort === s.value
                ? "bg-accent text-accent-foreground"
                : "bg-surface-raised text-muted hover:text-foreground"
            )}
          >
            {s.icon}
            {s.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <LayoutGrid size={15} className="hidden shrink-0 text-muted sm:block" />
        <select
          value={genre}
          onChange={(e) => onGenreChange(e.target.value)}
          className="w-full rounded-full border border-border bg-surface-raised px-3.5 py-2 text-sm font-medium outline-none focus:ring-2 focus:ring-accent/40 sm:w-auto"
        >
          <option value="">All Genres</option>
          {GENRES.map((g) => (
            <option key={g.slug} value={g.slug}>
              {g.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
