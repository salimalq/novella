import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  /** Small-caps label above the title. */
  eyebrow?: string;
  description?: string;
  /** Right-aligned controls — search, filters, counts. */
  actions?: React.ReactNode;
  /** Sits below the header block, full width (stat bands, segmented controls). */
  children?: React.ReactNode;
  className?: string;
}

/**
 * The masthead for every interior page. Previously each page opened with a
 * bare `h1`, which made Discover, My Books and Settings feel like three
 * different products; the tinted wash and shared rhythm tie them together
 * and echo the home hero without competing with it.
 */
export default function PageHeader({
  title,
  eyebrow,
  description,
  actions,
  children,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn("paper-grain relative border-b border-border bg-surface-sunken", className)}>
      {/* Same warm wash as the hero, at a fraction of the strength — the page
          reads as part of the same family without shouting for attention. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-accent-soft/35 to-transparent"
      />

      <div className="shell relative py-9 sm:py-12">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
            <h1 className="font-display text-title font-semibold tracking-tight text-balance sm:text-h1">
              {title}
            </h1>
            {description && (
              <p className="mt-2 max-w-xl text-meta text-muted text-pretty">{description}</p>
            )}
          </div>

          {actions && <div className="shrink-0 sm:pb-1">{actions}</div>}
        </div>

        {children && <div className="mt-7">{children}</div>}
      </div>
    </div>
  );
}
