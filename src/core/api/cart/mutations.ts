import { useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiPatch, apiPost, apiPut, storePath } from "../client";
import { useAuth } from "@core/store/auth";
import { cartKeys } from "./keys";
import { checkoutKeys } from "../checkout/keys";
import { userKeys } from "../users/keys";
import type {
  CreateCartRequest,
  CreateCartResponse,
  GetCartResponse,
  TransferCartRequest,
  UpdateCartItemsRequest,
  UpdateCartItemsResponse,
  UpdateCartSettingsRequest,
} from "./models";

/**
 * Share the mutation key across all product cards. Two concurrent anonymous
 * `POST /carts` calls create separate carts, but the browser only tracks one ID.
 */
export function useCreateCart() {
  return useMutation({
    mutationKey: ["cart", "create"],
    mutationFn: (body: CreateCartRequest) =>
      apiPost<CreateCartResponse>(storePath("/carts"), body),
  });
}

/**
 * Apply the optimistic delta only to cached lines. New items need product and price
 * data from the next fetch. `prices.base` and `prices.discounted` are line totals;
 * scale them with quantity so `useServerCartView` shows a stable unit price.
 */
function patchCartItemQuantity(
  cart: GetCartResponse,
  purchaseKey: string,
  quantityDelta: number,
): GetCartResponse {
  const items = cart.cart.items
    .map((item) => {
      if (item.purchaseKey !== purchaseKey) return item;
      const nextQuantity = Math.max(0, item.quantity.current + quantityDelta);
      const scale = item.quantity.current > 0 ? nextQuantity / item.quantity.current : 1;
      return {
        ...item,
        quantity: { ...item.quantity, current: nextQuantity },
        prices: {
          base: item.prices.base * scale,
          discounted: item.prices.discounted != null ? item.prices.discounted * scale : null,
        },
      };
    })
    .filter((item) => item.quantity.current > 0);
  return { ...cart, cart: { ...cart.cart, items } };
}

export function useUpdateCartItems(cartId: string) {
  const qc = useQueryClient();
  const cartKey = cartKeys.cart(cartId);
  const itemsKey = cartKeys.items(cartId);

  // Send each delta immediately, then refetch once the last PATCH settles.
  // This also reconciles optimistic quantities after a failed request.
  const inFlight = useRef(0);

  return useMutation({
    mutationFn: (body: UpdateCartItemsRequest) =>
      apiPatch<UpdateCartItemsResponse>(storePath(`/carts/${cartId}/items`), body),
    onMutate: async (body) => {
      inFlight.current += 1;
      await qc.cancelQueries({ queryKey: cartKey });
      const previous = qc.getQueryData<GetCartResponse>(cartKey);
      if (previous) {
        const next = body.items.reduce(
          (cart, { purchaseKey, quantityDelta }) =>
            patchCartItemQuantity(cart, purchaseKey, quantityDelta),
          previous,
        );
        qc.setQueryData(cartKey, next);
      }
    },
    onSettled: () => {
      inFlight.current -= 1;
      if (inFlight.current === 0) {
        qc.invalidateQueries({ queryKey: cartKey });
        qc.invalidateQueries({ queryKey: itemsKey });
      }
    },
  });
}

export function useUpdateCartSettings(cartId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateCartSettingsRequest) =>
      apiPut<void>(storePath(`/carts/${cartId}/settings`), body),
    onSuccess: () => qc.invalidateQueries({ queryKey: cartKeys.cart(cartId) }),
  });
}

/**
 * PUT /carts/current takes the guest cart ID in `sourceCartId`, not in the URL.
 * On success (204), remove cached cart and checkout data: the `current` key can
 * refer to different accounts on the same device. Invalidation alone can serve stale data.
 */
export function useTransferCart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: TransferCartRequest) => apiPut<void>(storePath("/carts/current"), body),
    onSuccess: () => {
      qc.removeQueries({ queryKey: cartKeys.cart("current") });
      qc.removeQueries({ queryKey: checkoutKeys.checkout("current") });
      const userId = useAuth.getState().userId;
      if (userId) qc.invalidateQueries({ queryKey: userKeys.profile(userId) });
    },
  });
}

export function useDeleteCart() {
  return useMutation({
    mutationFn: (cartId: string) => apiDelete<void>(storePath(`/carts/${cartId}`)),
  });
}
