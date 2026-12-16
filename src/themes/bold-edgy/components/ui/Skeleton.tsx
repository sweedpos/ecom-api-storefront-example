import { cn } from "@core/lib/cn";

/** The `.skeleton-outline` animation lives in the Bold theme’s `theme/utilities.css`. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn("skeleton-outline overflow-hidden", className)} />
  );
}
