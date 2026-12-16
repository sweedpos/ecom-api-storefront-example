import { useCallback, useState } from "react";
import { useIsMutating, useQueryClient } from "@tanstack/react-query";
import { useServerCart } from "@core/store/serverCart";
import { useScope } from "@core/store/scope";
import { usePendingCartAdds } from "@core/store/pendingCartAdds";
import type { SaleType } from "../models";
import { toWireSaleType } from "../shared";
import { cartKeys } from "./keys";
import { useCreateCart, useUpdateCartItems, useUpdateCartSettings } from "./mutations";
import { useServerCartView } from "./useServerCartView";
import type { GetCartResponse } from "./models";

export type StockHint = { purchaseKey: string; requested: number; applied: number };

/**
 * Single entry point for every cart-mutating UI action (add, change quantity, remove).
 * If there's no cart yet, adding the first item issues
 * `POST /carts` seeded with that item and the current scope's settings; every later change is
 * a quantity delta PATCHed against the existing cart — never an absolute quantity.
 *
 * `useCreateCart`/`useUpdateCartItems` already invalidate the cart query on success, so the
 * next real fetch is the reconciled truth. `stockHint` compares what was requested against
 * what the refetched cart actually holds (e.g. server clamped to a stock limit) so a caller can
 * show a soft, non-blocking notice instead of silently disagreeing with the user's tap.
 *
 * `addItem` on a purchase key that isn't in the cart yet — whether because there's no cart at
 * all, or the cart exists but has never held this item — has nothing in the query cache to
 * optimistically patch, so it records it in the shared `usePendingCartAdds` store instead (see
 * `useServerCartView`, which folds it into `count` and self-clears once the real fetch confirms
 * the item). Not exposed from this hook directly — read `useServerCartView().pendingAdds` where a
 * per-item optimistic quantity is needed (PDP, catalog quick-add).
 *
 * Block adds across all components while the first guest cart is being created.
 * Concurrent guest POSTs would produce separate carts instead of adding to the same cart.
 */
export function useCartActions() {
  const cartId = useServerCart((s) => s.cartId);
  const setCartId = useServerCart((s) => s.setCartId);
  const saleType = useScope((s) => s.saleType);
  const isResident = useScope((s) => s.isResident);
  const qc = useQueryClient();
  const createCart = useCreateCart();
  const updateItems = useUpdateCartItems(cartId ?? "");
  const [stockHint, setStockHint] = useState<StockHint | null>(null);
  const { items: liveCartItems } = useServerCartView();
  const setPendingAdd = usePendingCartAdds((s) => s.setPending);
  const clearPendingAdd = usePendingCartAdds((s) => s.clearPending);
  // Global, not per-component: `useCreateCart()` is a fresh mutation object per caller, but
  // `useIsMutating` observes every in-flight mutation sharing this key across the whole app.
  const isCreatingCart = useIsMutating({ mutationKey: ["cart", "create"] }) > 0;

  const reconcile = useCallback(
    (id: string, purchaseKey: string, requested: number) => {
      const cart = qc.getQueryData<GetCartResponse>(cartKeys.cart(id));
      const applied = cart?.cart.items.find((i) => i.purchaseKey === purchaseKey)?.quantity
        .current;
      if (applied != null && applied < requested) {
        setStockHint({ purchaseKey, requested, applied });
      }
    },
    [qc],
  );

  const applyDelta = useCallback(
    (purchaseKey: string, quantityDelta: number, requestedTotal: number) => {
      if (!cartId) return;
      // A cart can already exist (e.g. an already-signed-in user's resolved-to-"current" cart)
      // while this specific item has never been added to it — `patchCartItemQuantity`'s
      // cache-level optimistic write is then a no-op (nothing to bump), so track the absolute
      // target quantity in the shared store instead. Every caller here (addItem, setQuantity,
      // removeItem) already computes `requestedTotal` as the correct absolute post-change
      // quantity, so overwriting rather than accumulating is correct even across a rapid burst of
      // clicks on the same still-uncached item.
      const alreadyInCart = liveCartItems.some((i) => i.purchaseKey === purchaseKey);
      if (!alreadyInCart) {
        if (requestedTotal > 0) setPendingAdd(purchaseKey, requestedTotal);
        else clearPendingAdd(purchaseKey);
      }
      updateItems.mutate(
        { items: [{ purchaseKey, quantityDelta }] },
        {
          onSuccess: () => reconcile(cartId, purchaseKey, requestedTotal),
          onError: () => {
            if (!alreadyInCart) clearPendingAdd(purchaseKey);
          },
        },
      );
    },
    [cartId, updateItems, reconcile, liveCartItems, setPendingAdd, clearPendingAdd],
  );

  const addItem = useCallback(
    (purchaseKey: string, quantity: number, currentQuantity = 0) => {
      if (!cartId) {
        // Block rather than fire a second, concurrent POST /carts — see isCreatingCart's
        // docstring above for why that's unsafe for an anonymous cart specifically. Callers
        // should also disable their own controls on `isCreatingCart` so this isn't a silent
        // no-op; it's a backstop, not the primary UX.
        if (isCreatingCart) return;
        // No cart at all yet — applyDelta is never reached, so this is the one case that needs
        // to set the pending-add placeholder itself (see its comment above for why).
        setPendingAdd(purchaseKey, quantity);
        createCart.mutate(
          {
            settings: { saleType: toWireSaleType(saleType), isResident },
            items: [{ purchaseKey, quantity }],
          },
          {
            onSuccess: (data) => setCartId(data.id),
            onError: () => clearPendingAdd(purchaseKey),
          },
        );
        return;
      }
      applyDelta(purchaseKey, quantity, currentQuantity + quantity);
    },
    [
      cartId,
      isCreatingCart,
      saleType,
      isResident,
      createCart,
      setCartId,
      applyDelta,
      setPendingAdd,
      clearPendingAdd,
    ],
  );

  const setQuantity = useCallback(
    (purchaseKey: string, currentQuantity: number, nextQuantity: number) => {
      const delta = nextQuantity - currentQuantity;
      if (delta === 0) return;
      applyDelta(purchaseKey, delta, nextQuantity);
    },
    [applyDelta],
  );

  const removeItem = useCallback(
    (purchaseKey: string, currentQuantity: number) => {
      applyDelta(purchaseKey, -currentQuantity, 0);
    },
    [applyDelta],
  );

  return {
    addItem,
    setQuantity,
    removeItem,
    stockHint,
    clearStockHint: () => setStockHint(null),
    isPending: createCart.isPending || updateItems.isPending,
    // Only meaningful while `cartId` is null — once a real cart exists, actions never go through
    // createCart again and this stays false. Callers should disable add/stepper controls on this
    // (see the hook's own docstring) rather than let a click through to `addItem`'s own backstop.
    isCreatingCart,
  };
}

/**
 * The sale-type toggle must update the server cart, not just flip local scope
 * state. Wraps `useScope`'s `setSaleType` so every caller (both themes' Header) gets the sync
 * for free instead of re-deriving it. A no-op PATCH is skipped when there's no cart yet — the
 * next cart creation already reads the fresh `saleType` from scope directly.
 */
export function useSaleTypeSync() {
  const saleType = useScope((s) => s.saleType);
  const setSaleTypeLocal = useScope((s) => s.setSaleType);
  const isResident = useScope((s) => s.isResident);
  const cartId = useServerCart((s) => s.cartId);
  const updateSettings = useUpdateCartSettings(cartId ?? "");

  const setSaleType = useCallback(
    (next: SaleType) => {
      setSaleTypeLocal(next);
      if (!cartId) return;
      updateSettings.mutate({ settings: { saleType: toWireSaleType(next), isResident } });
    },
    [setSaleTypeLocal, cartId, isResident, updateSettings],
  );

  return { saleType, setSaleType };
}
