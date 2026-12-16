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

  // Defensive normalisation — see restrained Price for the rationale.
  const safeBase = Number.isFinite(base) ? Math.max(0, base) : 0;
  const hasRealDiscount =
    typeof sale === "number" && Number.isFinite(sale) && sale > 0 && sale < safeBase;

  if (hasRealDiscount) {
    return (
      <span className={cn("inline-flex items-baseline gap-2", className)}>
        <span className={cn("text-stone-500 line-through tabular-nums", sizeMap[size])}>
          {formatMoney(safeBase, currency)}
        </span>
        <span className={cn("text-acid font-bold tabular-nums", sizeMap[size])}>
          {formatMoney(sale!, currency)}
        </span>
      </span>
    );
  }

  return (
    <span className={cn("font-medium tabular-nums", sizeMap[size], className)}>
      {safeBase === 0 ? "FREE" : formatMoney(safeBase, currency)}
    </span>
  );
}
