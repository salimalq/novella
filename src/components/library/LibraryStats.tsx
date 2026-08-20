import { cn } from "@/lib/utils";

interface LibraryStatsProps {
  total: number;
  read: number;
  /** "want-to-read" has no read/unread split, so it shows a single count. */
  variant: "my-books" | "want-to-read";
}

/**
 * A shelf is a number the reader cares about, and the pages showed it only as
 * a grey subtitle. This makes the count the loudest thing on the header and,
 * for My Books, turns "how far through my shelf am I" into something you can
 * read at a glance instead of counting badges.
 */
export default function LibraryStats({ total, read, variant }: LibraryStatsProps) {
  if (total === 0) return null;

  const unread = total - read;
  const pct = total > 0 ? Math.round((read / total) * 100) : 0;

  if (variant === "want-to-read") {
    return (
      <div className="flex flex-wrap gap-3">
        <Stat label={total === 1 ? "book waiting" : "books waiting"} value={total} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
      <div className="flex flex-wrap gap-3">
        <Stat label={total === 1 ? "book" : "books"} value={total} />
        <Stat label="read" value={read} tone="secondary" />
        <Stat label="to go" value={unread} />
      </div>

      <div className="min-w-0 flex-1 sm:max-w-xs">
        <div className="mb-1.5 flex items-baseline justify-between gap-2">
          <span className="text-micro font-medium text-muted">Progress</span>
          <span className="text-micro font-semibold tabular-nums text-foreground">{pct}%</span>
        </div>
        {/* Width, not transform: the track is a fixed-size box and the fill is
            the only thing that moves, so there is no reflow to cause. */}
        <div
          className="h-1.5 overflow-hidden rounded-full bg-surface-raised"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${read} of ${total} books read`}
        >
          <div
            className="h-full rounded-full bg-secondary transition-[width] duration-500 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: number;
  tone?: "default" | "secondary";
}) {
  return (
    <div className="rounded-md border border-border bg-surface px-3.5 py-2 shadow-e1">
      <span
        className={cn(
          "font-display text-h3 font-semibold tabular-nums",
          tone === "secondary" ? "text-secondary" : "text-foreground"
        )}
      >
        {value}
      </span>
      <span className="ml-1.5 text-micro text-muted">{label}</span>
    </div>
  );
}
