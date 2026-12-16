import { Minus, Plus, X } from "lucide-react";
import { Link } from "react-router";
import { useCartActions } from "@core/api/cart/useCartActions";
import type { CartLineView } from "@core/api/cart/useServerCartView";
import { Price } from "@restrained/components/ui/Price";
import { Tag } from "@restrained/components/ui/Tag";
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
    <article className="flex gap-4 py-5 border-t border-ink-950/10 first:border-t-0">
      <Link
        to={`/demo/light/products/${item.productId}`}
        className="block shrink-0 w-20 h-24"
        data-cursor="hover"
      >
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-contain bg-white"
            loading="lazy"
          />
        ) : (
          // No packaging shot — render the same category-glyph
          // placeholder used elsewhere on the site.
          <div className="w-full h-full grid place-items-center bg-bone-100 text-stone-500">
            <CategoryIcon
              name={item.categoryName ?? item.name}
              className="w-10 h-10 [&>svg]:w-full [&>svg]:h-full"
            />
          </div>
        )}
      </Link>
      <div className="flex-1 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div>
            {item.brand && (
              <p className="text-sm uppercase tracking-[0.2em] text-stone-500">
                {item.brand}
              </p>
            )}
            <Link
              to={`/demo/light/products/${item.productId}`}
              className="font-display text-lg leading-snug hover:text-emerald-deep"
            >
              {item.name}
            </Link>
          </div>
          <button
            type="button"
            onClick={() => removeItem(item.purchaseKey, item.quantity)}
            aria-label="Remove"
            className="text-stone-500 hover:text-ink-950 mt-1"
            data-cursor="hover"
          >
            <X className="h-4 w-4" strokeWidth={1.4} />
          </button>
        </div>
        {/* Savings chip — surfaces a real discount on the line so the
            user sees what the promo actually saved, not just a price.
            Hidden when sale === base / no sale. */}
        {item.price.sale != null && item.price.sale < item.price.base && (
          <p className="text-sm uppercase tracking-[0.18em] text-emerald-deep">
            You save{" "}
            {formatMoney(
              (item.price.base - item.price.sale) * item.quantity,
              item.price.currency,
            )}
          </p>
        )}
        {item.promotionCount > 0 && (
          <div className="flex flex-wrap gap-1">
            <Tag tone="emerald">
              {item.promotionCount === 1 ? "Promo applied" : `${item.promotionCount} promos applied`}
            </Tag>
          </div>
        )}
        <div
          className={
            compact
              ? "flex items-center justify-between text-sm"
              : "mt-2 flex items-center justify-between"
          }
        >
          {/* Rounded pill stepper — mirrors the quick-add chip on the
              listing card so the two surfaces feel like one control. */}
          <div className="inline-flex items-stretch h-9 rounded-full bg-ink-950 text-bone-50 shadow-soft">
            <button
              type="button"
              onClick={() =>
                item.quantity <= 1
                  ? removeItem(item.purchaseKey, item.quantity)
                  : setQuantity(item.purchaseKey, item.quantity, item.quantity - 1)
              }
              className="w-9 grid place-items-center rounded-l-full hover:bg-emerald-deep transition-colors"
              aria-label="Decrease"
              data-cursor="hover"
            >
              <Minus className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
            <span className="min-w-[1.75rem] inline-flex items-center justify-center text-sm tabular-nums">
              {item.quantity}
            </span>
            <button
              type="button"
              disabled={item.quantity >= item.available}
              onClick={() => setQuantity(item.purchaseKey, item.quantity, item.quantity + 1)}
              className="w-9 grid place-items-center rounded-r-full hover:bg-emerald-deep transition-colors disabled:opacity-40 disabled:hover:bg-ink-950"
              aria-label="Increase"
              data-cursor="hover"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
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
          />
        </div>
      </div>
    </article>
  );
}
