import { Minus, Plus, X } from "lucide-react";
import { Link } from "react-router";
import { useCartActions } from "@core/api/cart/useCartActions";
import type { CartLineView } from "@core/api/cart/useServerCartView";
import { Price } from "@bold/components/ui/Price";
import { CategoryIcon } from "@core/icons/categoryIcon";
import { formatMoney } from "@core/lib/format";

export function CartLine({
  item,
  compact = false,
}: {
  item: CartLineView;
  compact?: boolean;
}) {
  const { setQuantity, removeItem } = useCartActions();

  return (
    <article className="flex gap-4 py-5 border-t border-ink-700 first:border-t-0">
      <Link
        to={`/demo/bold/products/${item.productId}`}
        className={
          item.image
            ? "block shrink-0 w-20 h-24 bg-white overflow-hidden"
            : "block shrink-0 w-20 h-24 bg-[image:var(--frame-ink)] border border-ink-700 overflow-hidden grid place-items-center text-acid/70"
        }
        data-cursor="hover"
      >
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-contain p-2"
            loading="lazy"
          />
        ) : (
          <CategoryIcon
            name={item.categoryName ?? item.name}
            className="w-10 h-10 [&>svg]:w-full [&>svg]:h-full"
          />
        )}
      </Link>
      <div className="flex-1 flex flex-col gap-2 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {item.brand && (
              <p className="text-mono text-[12px] text-stone-400 truncate">
                {item.brand.toUpperCase()}
              </p>
            )}
            <Link
              to={`/demo/bold/products/${item.productId}`}
              className="font-display italic font-extrabold text-lg leading-tight text-bone-50 hover:text-acid transition-colors line-clamp-2 block"
            >
              {item.name}
            </Link>
          </div>
          <button
            type="button"
            onClick={() => removeItem(item.purchaseKey, item.quantity)}
            aria-label="Remove"
            className="shrink-0 h-6 w-6 grid place-items-center text-stone-500 hover:text-scarlet hover:bg-bone-50/[0.04] transition-colors"
            data-cursor="hover"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
        </div>
        {/* Real-money savings — only when there's an actual discount.
            Mirrors the "you save X" line on the restrained theme so
            both carts surface the value of the active promo. */}
        {item.price.sale != null && item.price.sale < item.price.base && (
          <p className="text-mono text-[12px] text-acid">
            ▶ SAVE{" "}
            {formatMoney(
              (item.price.base - item.price.sale) * item.quantity,
              item.price.currency,
            )}
          </p>
        )}
        {item.promotionCount > 0 && (
          <div className="flex flex-wrap gap-1">
            <span className="text-mono text-[12px] px-1.5 py-0.5 bg-acid text-ink-950">
              {item.promotionCount === 1 ? "PROMO" : `${item.promotionCount} PROMOS`}
            </span>
          </div>
        )}
        <div
          className={
            compact
              ? "flex items-center justify-between text-sm mt-1"
              : "mt-2 flex items-center justify-between"
          }
        >
          <div className="inline-flex items-center border border-ink-700 bg-ink-900">
            <button
              type="button"
              onClick={() =>
                item.quantity <= 1
                  ? removeItem(item.purchaseKey, item.quantity)
                  : setQuantity(item.purchaseKey, item.quantity, item.quantity - 1)
              }
              className="h-8 w-8 grid place-items-center text-bone-50 hover:bg-acid hover:text-ink-950 transition-colors"
              aria-label="Decrease"
              data-cursor="hover"
            >
              <Minus className="h-3 w-3" strokeWidth={1.6} />
            </button>
            <span className="w-8 text-center text-mono text-sm text-bone-50 tabular-nums">
              {item.quantity}
            </span>
            <button
              type="button"
              disabled={item.quantity >= item.available}
              onClick={() => setQuantity(item.purchaseKey, item.quantity, item.quantity + 1)}
              className="h-8 w-8 grid place-items-center text-bone-50 hover:bg-acid hover:text-ink-950 transition-colors disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-bone-50"
              aria-label="Increase"
              data-cursor="hover"
            >
              <Plus className="h-3 w-3" strokeWidth={1.6} />
            </button>
          </div>
          <Price
            base={item.price.base * item.quantity}
            sale={
              item.price.sale != null
                ? item.price.sale * item.quantity
                : undefined
            }
            currency={item.price.currency}
            size={compact ? "sm" : "md"}
            className="text-bone-50"
          />
        </div>
      </div>
    </article>
  );
}
