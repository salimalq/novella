import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * The type scale from globals.css, declared to tailwind-merge.
 *
 * Without this, `twMerge` has no idea `text-meta` is a font size — the names
 * are ours, not Tailwind's — so it files it under text *colour* and treats it
 * as conflicting with the colour set alongside it. The later class wins, which
 * meant every filled button silently lost its foreground colour:
 *
 *   "bg-accent text-accent-foreground …" + "h-10 px-4 text-meta gap-2"
 *      → "bg-accent … h-10 px-4 text-meta gap-2"
 *
 * leaving the label to inherit body text — near-black on burgundy in light
 * mode. Listing the scale here restores the intended `font-size` grouping so
 * size and colour stop competing.
 */
const FONT_SIZES = [
  "micro",
  "meta",
  "body",
  "lede",
  "h3",
  "h2",
  "h1",
  "title",
  "display",
  "display-sm",
  "display-lg",
];

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: FONT_SIZES }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatYear(date: string | null): string | null {
  if (!date) return null;
  const match = date.match(/\d{4}/);
  return match ? match[0] : null;
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return `${text.slice(0, length).trim()}…`;
}
