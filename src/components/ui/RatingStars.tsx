import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingStarsProps {
  rating: number | null;
  count?: number;
  size?: "sm" | "md";
  showCount?: boolean;
}

export default function RatingStars({ rating, count = 0, size = "sm", showCount = true }: RatingStarsProps) {
  const iconSize = size === "sm" ? 13 : 16;

  if (rating === null) {
    return <span className="text-xs text-muted">No ratings yet</span>;
  }

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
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
      <span className={cn("font-medium text-foreground", size === "sm" ? "text-xs" : "text-sm")}>
        {rating.toFixed(1)}
      </span>
      {showCount && count > 0 && (
        <span className="text-xs text-muted">({count.toLocaleString()})</span>
      )}
    </div>
  );
}
