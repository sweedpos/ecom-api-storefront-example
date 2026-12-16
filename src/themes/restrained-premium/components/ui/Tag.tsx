import type { ReactNode } from "react";
import { cn } from "@core/lib/cn";

type Tone = "default" | "emerald" | "ink" | "ghost";

const toneMap: Record<Tone, string> = {
  default:
    "border-stone-400 text-stone-600 bg-bone-50/60",
  emerald:
    "border-emerald-deep/40 text-emerald-deep bg-emerald-deep/5",
  ink: "border-ink-950 text-ink-950 bg-bone-100",
  ghost: "border-transparent text-stone-500 bg-transparent",
};

export function Tag({
  children,
  tone = "default",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-3 py-1 text-sm uppercase tracking-[0.2em] border rounded-full",
        toneMap[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
