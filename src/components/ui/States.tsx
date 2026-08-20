import { AlertTriangle, BookOpen, SearchX } from "lucide-react";
import Button from "./Button";
import { cn } from "@/lib/utils";

const CARD_WIDTH = {
  sm: "w-[8.5rem] sm:w-[9.5rem]",
  md: "w-[10rem] sm:w-[11rem]",
} as const;

export function BookCardSkeleton({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <div className={cn("shrink-0", CARD_WIDTH[size])}>
      <div className="aspect-[2/3] rounded-md animate-shimmer" />
      <div className="mt-3 h-3.5 w-[85%] rounded-sm animate-shimmer" />
      <div className="mt-1.5 h-3 w-[55%] rounded-sm animate-shimmer" />
    </div>
  );
}

export function CarouselSkeleton({ count = 7, size = "md" }: { count?: number; size?: "sm" | "md" }) {
  return (
    <div className="scrollbar-none flex gap-5 overflow-hidden pb-2">
      {Array.from({ length: count }).map((_, i) => (
        <BookCardSkeleton key={i} size={size} />
      ))}
    </div>
  );
}

export function GridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>
          <div className="aspect-[2/3] rounded-md animate-shimmer" />
          <div className="mt-3 h-3.5 w-[85%] rounded-sm animate-shimmer" />
          <div className="mt-1.5 h-3 w-[55%] rounded-sm animate-shimmer" />
        </div>
      ))}
    </div>
  );
}

/** Ghosted covers that hint at what a filled shelf will look like. */
function GhostShelf() {
  return (
    <div aria-hidden="true" className="pointer-events-none mb-8 flex justify-center gap-3 opacity-[0.35]">
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className={cn(
            "aspect-[2/3] w-14 rounded-md border border-dashed border-border bg-surface-raised sm:w-16",
            i === 0 && "hidden sm:block",
            i === 4 && "hidden sm:block"
          )}
          style={{ transform: `translateY(${Math.abs(i - 2) * 5}px)` }}
        />
      ))}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  showGhostShelf = false,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  showGhostShelf?: boolean;
}) {
  return (
    // Elements arrive in reading order — mark, then message, then the way out.
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="animate-card-in">
        {showGhostShelf ? (
          <GhostShelf />
        ) : (
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-surface-raised text-muted">
            {icon ?? <BookOpen size={22} strokeWidth={1.5} />}
          </div>
        )}
      </div>
      <h3 className="animate-card-in font-display text-h3 font-semibold" style={{ animationDelay: "0.06s" }}>
        {title}
      </h3>
      {description && (
        <p
          className="animate-card-in mt-2 max-w-sm text-meta leading-relaxed text-muted text-pretty"
          style={{ animationDelay: "0.12s" }}
        >
          {description}
        </p>
      )}
      {action && (
        <div className="animate-card-in mt-6" style={{ animationDelay: "0.18s" }}>
          {action}
        </div>
      )}
    </div>
  );
}

export function ErrorState({
  title = "That didn't load",
  description = "The book catalogue didn't respond just then. It's usually back within a moment.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="animate-card-in mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-danger/10 text-danger">
        <AlertTriangle size={22} strokeWidth={1.5} />
      </div>
      <h3 className="animate-card-in font-display text-h3 font-semibold" style={{ animationDelay: "0.06s" }}>
        {title}
      </h3>
      <p
        className="animate-card-in mt-2 max-w-sm text-meta leading-relaxed text-muted text-pretty"
        style={{ animationDelay: "0.12s" }}
      >
        {description}
      </p>
      {onRetry && (
        <div className="animate-card-in mt-6" style={{ animationDelay: "0.18s" }}>
          <Button variant="outline" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}

export function NoResultsState({ query }: { query?: string }) {
  return (
    <EmptyState
      icon={<SearchX size={22} strokeWidth={1.5} />}
      title={query ? `Nothing found for “${query}”` : "No books found"}
      description={
        query
          ? "Try a different spelling, a shorter phrase, or search by author instead."
          : "Try adjusting your search or filters."
      }
    />
  );
}
