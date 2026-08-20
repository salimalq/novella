import { cn } from "@/lib/utils";

export default function Badge({
  children,
  className,
  variant = "default",
}: {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "secondary" | "outline";
}) {
  const styles = {
    default: "bg-accent-soft text-accent",
    secondary: "bg-secondary-soft text-secondary",
    outline: "border border-border text-muted",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-sm px-2 py-0.5 text-micro font-medium",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
