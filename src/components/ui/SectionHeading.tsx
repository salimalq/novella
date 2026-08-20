import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  /** Small-caps label above the title — names the *kind* of section. */
  eyebrow?: string;
  /** Renders a "See all" affordance aligned to the title's baseline. */
  seeAllHref?: string;
  seeAllLabel?: string;
  className?: string;
}

/**
 * Every section on the site — shelves, genre strip, promo bands — heads with
 * this. Before it existed each surface hand-rolled its own heading and they
 * had drifted apart in size, spacing and the presence of a "See all" link.
 */
export default function SectionHeading({
  title,
  subtitle,
  eyebrow,
  seeAllHref,
  seeAllLabel = "See all",
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("mb-5 flex items-end justify-between gap-4", className)}>
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
        <h2 className="font-display text-h2 font-semibold tracking-tight text-balance">{title}</h2>
        {subtitle && <p className="mt-1 text-meta text-muted text-pretty">{subtitle}</p>}
      </div>

      {seeAllHref && (
        <Link
          href={seeAllHref}
          className="group/all -my-1 flex shrink-0 items-center gap-1.5 rounded-sm py-1 text-meta font-medium text-muted transition-colors hover:text-accent"
        >
          {seeAllLabel}
          <ArrowRight
            size={14}
            className="transition-transform duration-200 group-hover/all:translate-x-0.5"
          />
        </Link>
      )}
    </div>
  );
}
