import { cn } from "@core/lib/cn";
import { formatMoney } from "@core/lib/format";

export function Price({
  base,
  sale,
  currency = "USD",
  className,
  size = "md",
}: {
  base: number;
  sale?: number | null;
  currency?: string;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const sizeMap = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-xl",
    xl: "text-3xl",
  } as const;

  // Clamp the base price at zero. Show a discount only for a positive price below the base.
  const safeBase = Number.isFinite(base) ? Math.max(0, base) : 0;
  const hasRealDiscount =
    typeof sale === "number" && Number.isFinite(sale) && sale > 0 && sale < safeBase;

  if (hasRealDiscount) {
    return (
      <span className={cn("inline-flex items-baseline gap-2", className)}>
        <span className={cn("text-stone-500 line-through tabular-nums", sizeMap[size])}>
          {formatMoney(safeBase, currency)}
        </span>
        <span className={cn("text-emerald-deep font-medium tabular-nums", sizeMap[size])}>
          {formatMoney(sale!, currency)}
        </span>
      </span>
    );
  }

  // Free-product case (base === 0) reads cleaner as "Free" than "$0.00";
  // every other amount uses the locale-formatted money string.
  return (
    <span className={cn("font-medium tabular-nums", sizeMap[size], className)}>
      {safeBase === 0 ? "Free" : formatMoney(safeBase, currency)}
    </span>
  );
}
