import { useEffect, useMemo } from "react";
import { useServerCart } from "@core/store/serverCart";
import { usePendingCartAdds } from "@core/store/pendingCartAdds";
import { DEFAULT_CURRENCY, imageUrl } from "../models";
import { useCartQuery } from "./queries";
import type { CartItemModel, CartRelationsModel } from "./models";

/**
 * Join cart lines to products, variants, brands and categories in `relations`
 * for the drawer, cart page and header. Cart lines omit strain and package size.
 */
export type CartLineView = {
  purchaseKey: string;
  productId: string;
  variantId: string;
  quantity: number;
  /** Total stock available for this variant — used to disable the stepper's "+". */
  available: number;
  name: string;
  brand?: string;
  image: string;
  categoryName?: string;
  price: { base: number; sale?: number | null; currency: string };
  promotionCount: number;
};

function toLineView(
  item: CartItemModel,
  relations: CartRelationsModel | undefined,
): CartLineView {
  const product = relations?.products.find((p) => p.id === item.productId);
  const variant = product?.variants.find((v) => v.id === item.variantId);
  const brand = relations?.brands.find((b) => b.id === product?.attributes.brandId)?.name;
  const category = relations?.categories.find((c) => c.id === product?.attributes.categoryId)
    ?.name;
  // Convert line totals to unit prices before the UI multiplies them by quantity.
  const quantity = item.quantity.current || 1;
  return {
    purchaseKey: item.purchaseKey,
    productId: item.productId,
    variantId: item.variantId,
    quantity: item.quantity.current,
    available: item.quantity.available,
    name: product?.name ?? "Item",
    brand,
    image: imageUrl(variant?.images?.[0]) ?? "",
    categoryName: category,
    price: {
      base: item.prices.base / quantity,
      sale: item.prices.discounted != null ? item.prices.discounted / quantity : null,
      currency: DEFAULT_CURRENCY,
    },
    promotionCount: item.promotions.appliedIds.length,
  };
}

export function useServerCartView() {
  const cartId = useServerCart((s) => s.cartId);
  const { data, isPending } = useCartQuery(cartId);
  const pendingAdds = usePendingCartAdds((s) => s.pending);
  const clearPendingAdd = usePendingCartAdds((s) => s.clearPending);

  const items = useMemo(
    () => (data?.cart.items ?? []).map((item) => toLineView(item, data?.relations)),
    [data],
  );

  // Self-cleaning: once a pending add's purchaseKey actually shows up in a real fetch, its
  // quantity is already reflected in `items` — drop it from the pending map so it stops being
  // double-counted. Lives here (not wherever `addItem` was called from) so it clears correctly
  // regardless of which surface (PDP, catalog card, ...) originated the add.
  useEffect(() => {
    for (const purchaseKey of Object.keys(pendingAdds)) {
      if (items.some((i) => i.purchaseKey === purchaseKey)) clearPendingAdd(purchaseKey);
    }
  }, [items, pendingAdds, clearPendingAdd]);

  // Quantities for purchase keys not yet reflected in `items` (see usePendingCartAdds) still
  // count toward the header badge/cart count instantly, even though there's no product/price
  // data on hand yet to render a full line for them.
  const pendingCount = Object.entries(pendingAdds).reduce(
    (acc, [purchaseKey, quantity]) =>
      items.some((i) => i.purchaseKey === purchaseKey) ? acc : acc + quantity,
    0,
  );

  const count = items.reduce((acc, i) => acc + i.quantity, 0) + pendingCount;
  const subtotal = items.reduce(
    (acc, i) => acc + (i.price.sale ?? i.price.base) * i.quantity,
    0,
  );
  const savings = items.reduce((acc, i) => {
    if (i.price.sale != null && i.price.sale < i.price.base) {
      return acc + (i.price.base - i.price.sale) * i.quantity;
    }
    return acc;
  }, 0);

  return {
    cartId,
    items,
    count,
    subtotal,
    savings,
    currency: DEFAULT_CURRENCY,
    checkoutAvailability: data?.cart.checkoutAvailability ?? null,
    isPending,
    pendingAdds,
  };
}
