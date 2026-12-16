import { useQuery } from "@tanstack/react-query";
import { apiGet, storePath } from "../client";
import { checkoutKeys } from "./keys";
import type { GetCheckoutResponse } from "./models";

/** Checkout reads sale and delivery type from the cart, not query parameters. */
export function useCheckout(cartId: string | null) {
  return useQuery({
    queryKey: checkoutKeys.checkout(cartId ?? ""),
    queryFn: () => apiGet<GetCheckoutResponse>(storePath(`/carts/${cartId}/checkout`)),
    enabled: !!cartId,
  });
}
