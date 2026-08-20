import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingStarsProps {
  rating: number | null;
  count?: number;
  size?: "sm" | "md";
  showCount?: boolean;
  /** On cards, absence of stars already reads as "unrated" — omit the label to keep shelves clean. */
  hideWhenEmpty?: boolean;
}

export default function RatingStars({
  rating,
  count = 0,
  size = "sm",
  showCount = true,
  hideWhenEmpty = false,
}: RatingStarsProps) {
  const iconSize = size === "sm" ? 12 : 15;

  if (rating === null) {
    if (hideWhenEmpty) return null;
    return <span className="text-meta text-muted">No ratings yet</span>;
  }

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-px" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            size={iconSize}
            className={cn(
              i < Math.round(rating) ? "fill-gold text-gold" : "fill-transparent text-border"
            )}
            strokeWidth={1.5}
          />
        ))}
      </div>
      <span className={cn("font-medium tabular-nums text-foreground", size === "sm" ? "text-micro" : "text-meta")}>
        {rating.toFixed(1)}
      </span>
      {showCount && count > 0 && (
        <span className="text-micro text-muted">({count.toLocaleString()})</span>
      )}
      <span className="sr-only">{`Rated ${rating.toFixed(1)} out of 5${count > 0 ? ` from ${count} ratings` : ""}`}</span>
    </div>
  );
}
