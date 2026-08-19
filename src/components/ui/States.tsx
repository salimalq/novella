import { AlertTriangle, BookOpen, SearchX } from "lucide-react";
import Button from "./Button";

export function BookCardSkeleton() {
  return (
    <div className="w-40 sm:w-44 shrink-0">
      <div className="aspect-[2/3] rounded-lg animate-shimmer" />
      <div className="mt-2 h-3.5 w-4/5 rounded animate-shimmer" />
      <div className="mt-1.5 h-3 w-3/5 rounded animate-shimmer" />
    </div>
  );
}

export function CarouselSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="flex gap-4 overflow-hidden px-1">
      {Array.from({ length: count }).map((_, i) => (
        <BookCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function GridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-8">
      {Array.from({ length: count }).map((_, i) => (
        <BookCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-surface-raised text-muted">
        {icon ?? <BookOpen size={26} strokeWidth={1.5} />}
      </div>
      <h3 className="font-display text-lg font-medium">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description = "We couldn't load this right now. Please try again.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-danger/10 text-danger">
        <AlertTriangle size={26} strokeWidth={1.5} />
      </div>
      <h3 className="font-display text-lg font-medium">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-muted">{description}</p>
      {onRetry && (
        <div className="mt-5">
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
      icon={<SearchX size={26} strokeWidth={1.5} />}
      title="No books found"
      description={
        query
          ? `We couldn't find anything matching "${query}". Try a different title, author, or genre.`
          : "Try adjusting your search or filters."
      }
    />
  );
}
