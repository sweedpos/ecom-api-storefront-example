import { Link } from "react-router";
import { Minus, Plus } from "lucide-react";
import {
  DEFAULT_CURRENCY,
  imageUrl,
  variantPricing,
  type CatalogProductModel,
} from "@core/api/models";
import { Price } from "@restrained/components/ui/Price";
import { cn } from "@core/lib/cn";
import { useCartActions } from "@core/api/cart/useCartActions";
import { useServerCartView } from "@core/api/cart/useServerCartView";
import { CategoryIcon } from "@core/icons/categoryIcon";

const strainToneMap: Record<string, string> = {
  Indica: "bg-bone-50 text-ink-950",
  Sativa: "bg-emerald-soft text-bone-50",
  Hybrid: "bg-ink-950 text-bone-50",
};

/**
 * Image-frame backgrounds for catalog cards. Picked deterministically by
 * product id so a product always lands on the same tone, but the grid
 * gets editorial rhythm instead of a wall of identical bone-100 boxes.
 */
// Resolved at render through tokens.css — see --frame-bone-* / --frame-ink-card.
const frameTones = [
  "bg-[image:var(--frame-bone-a)]",
  "bg-[image:var(--frame-bone-b)]",
  "bg-[image:var(--frame-bone-c)]",
  "bg-[image:var(--frame-emerald)]",
  "bg-[image:var(--frame-ink-card)]",
];

function pickTone(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return frameTones[Math.abs(h) % frameTones.length];
}

export function ProductCard({
  product,
  brandName,
  strainType,
  categoryName,
  size = "md",
}: {
  product: CatalogProductModel;
  brandName?: string;
  strainType?: string;
  categoryName?: string;
  size?: "sm" | "md";
}) {
  const v = product.variants?.[0];
  const variantPrimary = imageUrl(v?.images?.[0]);
  const apiPrimary = imageUrl(product.images?.[0]) ?? variantPrimary;
  const apiHover = imageUrl(product.images?.[1]);
  const cover = apiPrimary;
  const hasCover = Boolean(cover);

  // Tint frames only when there's a real packaging shot to sit inside.
  // No-image cards use the uniform bone placeholder.
  const tone = hasCover ? pickTone(product.id) : "bg-bone-100";

  const promoCount =
    product.variants?.reduce(
      (acc, vv) => acc + (vv.promotionIds?.length ?? 0),
      0,
    ) ?? 0;

  const { addItem, setQuantity, removeItem, isCreatingCart } = useCartActions();
  const { items: cartItems, pendingAdds } = useServerCartView();
  // Falls back to the optimistic pending-add quantity while there's no cache entry yet for this
  // item (see usePendingCartAdds) — otherwise the quick-add button would sit unchanged until the
  // real request completes, instead of flipping to the stepper immediately.
  const cartQty =
    (v && cartItems.find((i) => i.purchaseKey === v.purchaseKey)?.quantity) ||
    (v ? (pendingAdds[v.purchaseKey] ?? 0) : 0);
  const pricing = variantPricing(v);
  const canQuickAdd = Boolean(pricing);

  function handleQuickAdd(e: React.MouseEvent) {
    // The whole card is a <Link>; stop the event so we don't navigate
    // when the user just wants to drop the default variant in the cart.
    e.preventDefault();
    e.stopPropagation();
    if (!v || !pricing) return;
    if (cartQty > 0) {
      setQuantity(v.purchaseKey, cartQty, cartQty + 1);
      return;
    }
    addItem(v.purchaseKey, 1, 0);
  }

  function handleDecrement(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!v) return;
    if (cartQty <= 1) {
      removeItem(v.purchaseKey, cartQty);
      return;
    }
    setQuantity(v.purchaseKey, cartQty, cartQty - 1);
  }

  return (
    <Link
      to={`/demo/light/products/${product.id}`}
      className="group block"
      data-cursor="hover"
    >
      <div
        className={cn(
          "relative overflow-hidden aspect-square transition-shadow duration-500 group-hover:shadow-soft",
          // Real packaging shots tend to ship on a white studio background;
          // a clean white frame lets them sit edge-to-edge without a visible
          // seam. No-image cards keep the tinted tone + category-icon glyph.
          hasCover ? "bg-white p-1" : tone,
        )}
      >
        <div className="relative w-full h-full overflow-hidden">
          {hasCover ? (
            <>
              <img
                src={cover ?? ""}
                alt={product.name}
                loading="lazy"
                draggable={false}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              />
              {apiHover && (
                <img
                  src={apiHover}
                  alt=""
                  aria-hidden
                  loading="lazy"
                  draggable={false}
                  className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                />
              )}
            </>
          ) : (
            <ProductPlaceholder categoryName={categoryName ?? product.name} />
          )}
        </div>

        {promoCount > 0 && (
          <span className="absolute left-3 top-3 inline-flex items-center px-3 py-1.5 text-sm bg-emerald-deep text-bone-50">
            On offer
          </span>
        )}
        {strainType && (
          <span
            className={cn(
              "absolute right-3 top-3 inline-flex items-center px-3 py-1.5 text-sm",
              strainToneMap[strainType] ?? "bg-bone-50 text-ink-950",
            )}
          >
            {strainType}
          </span>
        )}
        {canQuickAdd && cartQty === 0 && (
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={isCreatingCart}
            aria-label={`Add ${product.name} to cart`}
            data-cursor="hover"
            // Always visible on touch; reveal on hover for desktop so the
            // editorial frame isn't crowded by chrome at rest. No disabled:opacity here — it
            // isn't scoped to md:group-hover, so on desktop it'd fight (and beat) md:opacity-0,
            // making the button visible at 40% even without hovering. The `disabled` attribute
            // alone already blocks the click; that's all that matters while a cart is creating.
            className="absolute right-3 bottom-3 h-10 w-10 grid place-items-center rounded-full bg-ink-950 text-bone-50 shadow-soft opacity-100 md:opacity-0 md:translate-y-1 md:group-hover:opacity-100 md:group-hover:translate-y-0 transition-[opacity,transform] duration-300 hover:bg-emerald-deep disabled:cursor-not-allowed"
          >
            <Plus className="h-4 w-4" strokeWidth={1.6} />
          </button>
        )}
        {canQuickAdd && cartQty > 0 && (
          <div
            // Stepper height locked to h-10 so swapping in/out of the
            // ADD button doesn't nudge the card's vertical rhythm.
            className="absolute right-3 bottom-3 inline-flex items-stretch h-10 rounded-full bg-ink-950 text-bone-50 shadow-soft"
            onClick={(e) => e.preventDefault()}
          >
            <button
              type="button"
              onClick={handleDecrement}
              disabled={isCreatingCart}
              aria-label="Decrease quantity"
              data-cursor="hover"
              className="w-10 grid place-items-center rounded-l-full hover:bg-emerald-deep transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <Minus className="h-4 w-4" strokeWidth={1.6} />
            </button>
            <span className="min-w-[1.5rem] inline-flex items-center justify-center text-sm tabular-nums">
              {cartQty}
            </span>
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={isCreatingCart}
              aria-label="Increase quantity"
              data-cursor="hover"
              className="w-10 grid place-items-center rounded-r-full hover:bg-emerald-deep transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <Plus className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </div>
        )}
      </div>
      <div className={size === "sm" ? "mt-3" : "mt-5"}>
        {brandName && (
          <p className="text-sm text-stone-500">{brandName}</p>
        )}
        <p className="font-display text-xl leading-snug mt-1 group-hover:text-emerald-deep transition-colors">
          {product.name}
        </p>
        {pricing && (
          <div className="mt-2">
            <Price
              base={pricing.base}
              sale={pricing.sale ?? undefined}
              currency={DEFAULT_CURRENCY}
              size="sm"
            />
          </div>
        )}
      </div>
    </Link>
  );
}

/**
 * Placeholder for products without a packaging shot. Renders the category
 * icon matched to the product's classification (flower → bud, edibles →
 * gummy, accessories → tee, etc.) so the no-image grid still telegraphs
 * what's behind each card.
 */
function ProductPlaceholder({ categoryName }: { categoryName?: string }) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-bone-100 text-stone-500">
      <CategoryIcon
        name={categoryName}
        className="w-2/5 h-2/5 max-w-[140px] max-h-[140px] [&>svg]:w-full [&>svg]:h-full"
      />
    </div>
  );
}
