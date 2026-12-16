import { useQuery } from "@tanstack/react-query";
import { apiGet, storePath } from "../client";
import { cartKeys } from "./keys";
import type { GetCartItemsResponse, GetCartResponse } from "./models";

export function useCartQuery(cartId: string | null) {
  return useQuery({
    queryKey: cartKeys.cart(cartId ?? ""),
    queryFn: () => apiGet<GetCartResponse>(storePath(`/carts/${cartId}`)),
    enabled: !!cartId,
  });
}

export function useCartItems(cartId: string | null) {
  return useQuery({
    queryKey: cartKeys.items(cartId ?? ""),
    queryFn: () => apiGet<GetCartItemsResponse>(storePath(`/carts/${cartId}/items`)),
    enabled: !!cartId,
  });
}
