import { cn } from "@core/lib/cn";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden bg-stone-300/40 rounded-sm",
        "before:absolute before:inset-0 before:-translate-x-full",
        "before:bg-gradient-to-r before:from-transparent before:via-bone-50/60 before:to-transparent",
        "before:animate-[shimmer_1.6s_infinite]",
        className,
      )}
    />
  );
}
