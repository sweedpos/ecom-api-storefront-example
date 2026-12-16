import {
  DEFAULT_CURRENCY,
  variantPricing,
  type ProductVariantDetailsModel,
} from "@core/api/models";
import { cn } from "@core/lib/cn";
import { formatMoney } from "@core/lib/format";

export function VariantSelector({
  variants,
  activeId,
  onChange,
}: {
  variants: ProductVariantDetailsModel[];
  activeId: string | null;
  onChange: (id: string) => void;
}) {
  if (variants.length <= 1) return null;
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm uppercase tracking-[0.25em] text-stone-500">
        Choose size
      </legend>
      <div className="grid grid-cols-2 gap-2">
        {variants.map((v) => {
          const isOn = v.id === activeId;
          const price = variantPricing(v);
          const sale = price ? price.sale ?? price.base : null;
          const stockQty = v.stock?.quantity ?? 0;
          const disabled = stockQty <= 0 || !price;
          const sizeLabel =
            v.name ??
            (v.package?.itemSize
              ? `${v.package.itemSize.value}${v.package.itemSize.uom ?? ""}`
              : "Single");
          return (
            <button
              key={v.id}
              type="button"
              disabled={disabled}
              onClick={() => onChange(v.id)}
              className={cn(
                "flex items-baseline justify-between gap-3 px-4 py-3 border text-left transition-colors",
                isOn
                  ? "bg-ink-950 text-bone-50 border-ink-950"
                  : "border-ink-950/15 hover:border-ink-950",
                disabled && "opacity-40 cursor-not-allowed",
              )}
              data-cursor="hover"
            >
              <span className="font-medium">{sizeLabel}</span>
              <span
                className={cn(
                  "text-sm",
                  isOn ? "text-bone-50" : "text-stone-500",
                )}
              >
                {sale == null ? "Unavailable" : formatMoney(sale, DEFAULT_CURRENCY)}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
