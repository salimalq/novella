"use client";

import { Flame, Star, Sparkles, Clock, ChevronDown } from "lucide-react";
import { GENRES } from "@/lib/genres";
import { cn } from "@/lib/utils";

export type DiscoverSort = "relevance" | "popularity" | "rating" | "newest";

const SORTS: { value: DiscoverSort; label: string; icon: React.ReactNode }[] = [
  { value: "popularity", label: "Popular", icon: <Flame size={14} /> },
  { value: "rating", label: "Top Rated", icon: <Star size={14} /> },
  { value: "newest", label: "New", icon: <Clock size={14} /> },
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
      {/* Segmented control — wraps instead of scrolling off-screen. */}
      <div
        role="group"
        aria-label="Sort books"
        className="inline-flex flex-wrap gap-1 rounded-md border border-border bg-surface p-1 shadow-e1"
      >
        {SORTS.map((s) => (
          <button
            key={s.value}
            onClick={() => onSortChange(s.value)}
            aria-pressed={sort === s.value}
            className={cn(
              "flex items-center gap-1.5 rounded-sm px-3.5 py-1.5 text-meta font-medium transition-colors",
              sort === s.value
                ? "bg-accent text-accent-foreground shadow-e1"
                : "text-muted hover:text-foreground"
            )}
          >
            {s.icon}
            {s.label}
          </button>
        ))}
      </div>

      {/* Matches the segmented control's height, radius and surface. */}
      <div className="relative w-full sm:w-52">
        <select
          value={genre}
          onChange={(e) => onGenreChange(e.target.value)}
          aria-label="Filter by genre"
          className="h-11 w-full cursor-pointer appearance-none rounded-md border border-border bg-surface pl-3.5 pr-10 text-meta font-medium text-foreground shadow-e1 outline-none transition-colors hover:border-accent/40"
        >
          <option value="">All genres</option>
          {GENRES.map((g) => (
            <option key={g.slug} value={g.slug}>
              {g.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
        />
      </div>
    </div>
  );
}
