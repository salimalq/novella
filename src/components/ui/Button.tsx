import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg" | "icon";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

/**
 * Deliberate hierarchy: `primary` is the one action we want on a given view,
 * `outline` is the alternative, `ghost` is incidental. Only `primary` and
 * `secondary` carry elevation.
 */
const variants: Record<Variant, string> = {
  primary:
    "bg-accent text-accent-foreground shadow-e1 hover:brightness-[1.08] hover:shadow-e2 active:brightness-95 active:shadow-e1",
  secondary:
    "bg-secondary text-accent-foreground shadow-e1 hover:brightness-[1.08] hover:shadow-e2 active:brightness-95",
  outline:
    "border border-border bg-surface text-foreground hover:border-accent/40 hover:bg-surface-raised active:bg-surface-raised",
  ghost: "bg-transparent text-muted hover:bg-surface-raised hover:text-foreground",
  danger: "bg-danger text-white shadow-e1 hover:brightness-[1.08] active:brightness-95",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-micro gap-1.5",
  md: "h-10 px-4 text-meta gap-2",
  lg: "h-12 px-6 text-body gap-2",
  icon: "h-10 w-10",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex cursor-pointer items-center justify-center rounded-md font-medium",
          "transition-[background-color,box-shadow,filter,border-color,transform] duration-200",
          "active:scale-[0.985]",
          "disabled:pointer-events-none disabled:opacity-50",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export default Button;
