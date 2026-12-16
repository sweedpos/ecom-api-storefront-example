import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiPatch, storePath } from "../client";
import { cartKeys } from "../cart/keys";
import { checkoutKeys } from "./keys";
import type { UpdateCheckoutRequest, UpdateCheckoutResponse } from "./models";

export function useUpdateCheckout(cartId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateCheckoutRequest) =>
      apiPatch<UpdateCheckoutResponse>(storePath(`/carts/${cartId}/checkout`), body),
    onSuccess: (data) => {
      // Response doesn't carry the full `GetCheckoutResponse` shape (no `options`), so
      // invalidate rather than trying to merge a partial cache write.
      qc.invalidateQueries({ queryKey: checkoutKeys.checkout(cartId) });
      // `itemChanges` means the cart itself shifted (price/qty) server-side — refresh the
      // cart query too so the drawer/header badge/CartPage reflect it without a manual visit.
      // Gated on non-empty to avoid an extra round-trip on every ordinary step-advance PATCH.
      if (data.itemChanges.length > 0) {
        qc.invalidateQueries({ queryKey: cartKeys.cart(cartId) });
      }
    },
  });
}
