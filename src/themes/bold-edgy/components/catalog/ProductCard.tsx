import { Link } from "react-router";
import { motion } from "framer-motion";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import {
  DEFAULT_CURRENCY,
  imageUrl,
  variantPricing,
  type CatalogProductModel,
} from "@core/api/models";
import { Price } from "@bold/components/ui/Price";
import { FitText } from "@core/motion/FitText";
import { usePreview } from "@bold/store/preview";
import { useCartActions } from "@core/api/cart/useCartActions";
import { useServerCartView } from "@core/api/cart/useServerCartView";
import { cn } from "@core/lib/cn";
import { CategoryIcon } from "@core/icons/categoryIcon";

const strainAccent: Record<string, string> = {
  Indica: "text-bone-50",
  Sativa: "text-acid",
  Hybrid: "text-scarlet",
};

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

  const promoCount =
    product.variants?.reduce(
      (acc, vv) => acc + (vv.promotionIds?.length ?? 0),
      0,
    ) ?? 0;

  const tags = [
    brandName,
    strainType,
    v?.stock?.uom && v?.stock?.quantity != null
      ? `${v.stock.quantity}${v.stock.uom}`
      : null,
    promoCount > 0 ? "Deal" : null,
  ].filter(Boolean) as string[];

  // Preview the product in a drawer. Direct links open /demo/bold/products/:productId.
  const openPreview = usePreview((s) => s.open);
  function onClick(e: React.MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    openPreview(product.id);
  }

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
    // The card surface opens the PDP preview; stop the event so a quick
    // add doesn't also pop the drawer open at the same time.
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
      to={`/demo/bold/products/${product.id}`}
      onClick={onClick}
      data-cursor="hover"
      className={cn(
        "group relative w-full h-full flex flex-col bg-ink-900 overflow-hidden",
        size === "sm" ? "p-4" : "p-5",
      )}
    >
      {/* Animated acid outline — draws diagonally from top-left to
          bottom-right. Phase 1: top + left grow simultaneously out of
          the top-left corner (toward top-right and bottom-left). Phase
          2: right + bottom grow simultaneously, both arriving at the
          bottom-right corner together. Faster than the full perimeter
          sweep it replaces. */}
      <span aria-hidden className="pointer-events-none absolute inset-0 z-10">
        <span className="absolute top-0 left-0 h-px w-full bg-acid origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-150 ease-out" />
        <span className="absolute top-0 left-0 w-px h-full bg-acid origin-top scale-y-0 group-hover:scale-y-100 transition-transform duration-150 ease-out" />
        <span className="absolute top-0 right-0 w-px h-full bg-acid origin-top scale-y-0 group-hover:scale-y-100 transition-transform duration-150 ease-out delay-150" />
        <span className="absolute bottom-0 left-0 h-px w-full bg-acid origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-150 ease-out delay-150" />
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      >
        <span className="absolute -inset-x-10 top-0 h-px bg-acid/30 animate-[scan-line_1.6s_linear_infinite]" />
      </span>

      {/* Keep the metadata on one line so product images stay aligned. */}
      <div className="flex items-center gap-x-3 text-mono text-[12px] text-stone-400 mb-4 h-4 overflow-hidden whitespace-nowrap">
        {tags.slice(0, 3).map((t, i) => (
          <span key={t + i} className={cn("flex items-center gap-3 min-w-0", i === 0 && "text-acid")}>
            {i > 0 && <span aria-hidden>·</span>}
            <span className="truncate">{t}</span>
          </span>
        ))}
      </div>

      {/* Big square photo frame — white when there's a real photo so
          packaging shots blend; dark radial when we render the category
          glyph placeholder. */}
      <div
        className={cn(
          "relative w-full aspect-square overflow-hidden",
          hasCover ? "bg-white" : "bg-[image:var(--frame-ink)]",
        )}
      >
        {hasCover ? (
          <motion.img
            src={cover ?? ""}
            alt={product.name}
            loading="lazy"
            draggable={false}
            initial={{ scale: 1.04 }}
            whileHover={{ scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 w-full h-full object-contain p-2 md:p-3 transition-opacity duration-500"
            style={{ filter: "saturate(1.05) contrast(1.04)" }}
          />
        ) : (
          <ProductPlaceholder categoryName={categoryName ?? product.name} />
        )}
        {hasCover && apiHover && (
          <motion.img
            src={apiHover}
            alt=""
            aria-hidden
            loading="lazy"
            draggable={false}
            className={cn(
              "absolute inset-0 w-full h-full opacity-0 group-hover:opacity-100 transition-opacity duration-500",
              "object-contain p-2 md:p-3",
            )}
          />
        )}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-bone-50/[0.03] to-transparent"
        />
        <Cropmark className="top-2 left-2" rotate={0} />
        <Cropmark className="top-2 right-2" rotate={90} />
        <Cropmark className="bottom-2 left-2" rotate={-90} />
        <Cropmark className="bottom-2 right-2" rotate={180} />
      </div>

      {/* Title — auto-shrink so even 3-line names fit */}
      <div className="mt-5 h-[3.6em]">
        <FitText
          className="font-display italic font-extrabold text-bone-50"
          max={size === "sm" ? 22 : 28}
          min={14}
          lineHeight={1.05}
        >
          {product.name}
        </FitText>
      </div>

      <div className="flex items-baseline justify-between mt-auto pt-4">
        {pricing && (
          <Price
            base={pricing.base}
            sale={pricing.sale ?? undefined}
            currency={DEFAULT_CURRENCY}
            size="sm"
          />
        )}
        {strainType && (
          <span
            className={cn(
              "text-mono text-[12px]",
              strainAccent[strainType] ?? "text-bone-50",
            )}
          >
            {strainType}
          </span>
        )}
      </div>

      <div className="flex items-center gap-4 mt-4 border-t border-ink-700 pt-4">
        <span
          className="text-mono text-[12px] uppercase inline-flex items-center text-bone-50 group-hover:text-acid"
          style={{ transition: "color 500ms" }}
        >
          <ArrowUpRight
            className="h-3.5 w-3.5 transition-transform duration-500 group-hover:rotate-45 group-hover:translate-x-1"
            strokeWidth={1.6}
          />
        </span>
        {canQuickAdd && cartQty === 0 && (
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={isCreatingCart}
            aria-label={`Add ${product.name} to cart`}
            data-cursor="hover"
            // Match the stepper height to keep the row stable when the controls switch.
            className="ml-auto inline-flex items-center gap-2 h-9 px-3 bg-acid text-ink-950 text-mono text-[12px] hover:bg-bone-50 transition-colors disabled:opacity-40 disabled:hover:bg-acid"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            ADD
          </button>
        )}
        {canQuickAdd && cartQty > 0 && (
          <div
            // Stepper bound to the live cart quantity. Same h-9 as the
            // ADD button so the layout doesn't twitch on first add.
            className="ml-auto inline-flex items-stretch h-9 bg-acid text-ink-950"
            onClick={(e) => e.preventDefault()}
          >
            <button
              type="button"
              onClick={handleDecrement}
              disabled={isCreatingCart}
              aria-label="Decrease quantity"
              data-cursor="hover"
              className="w-9 grid place-items-center hover:bg-bone-50 transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <Minus className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
            <span className="px-2 inline-flex items-center text-mono text-[12px] font-bold tabular-nums border-x border-ink-950/30 min-w-[2rem] justify-center">
              {cartQty}
            </span>
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={isCreatingCart}
              aria-label="Increase quantity"
              data-cursor="hover"
              className="w-9 grid place-items-center hover:bg-bone-50 transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>
        )}
        {!canQuickAdd && (
          <span className="ml-auto text-mono text-[12px] text-stone-400">
            {promoCount > 0 ? "ON OFFER" : "IN STOCK"}
          </span>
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
    <div className="absolute inset-0 grid place-items-center text-acid/70">
      <CategoryIcon
        name={categoryName}
        className="w-2/5 h-2/5 max-w-[140px] max-h-[140px] [&>svg]:w-full [&>svg]:h-full"
      />
    </div>
  );
}

function Cropmark({
  className,
  rotate,
}: {
  className: string;
  rotate: number;
}) {
  return (
    <span
      aria-hidden
      className={cn("absolute h-3 w-3 pointer-events-none border-acid", className)}
      style={{
        borderTopWidth: rotate === 0 || rotate === 90 ? 1 : 0,
        borderLeftWidth: rotate === 0 || rotate === -90 ? 1 : 0,
        borderRightWidth: rotate === 90 || rotate === 180 ? 1 : 0,
        borderBottomWidth: rotate === -90 || rotate === 180 ? 1 : 0,
      }}
    />
  );
}
