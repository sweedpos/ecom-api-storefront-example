import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiPost, storePath } from "../client";
import { orderKeys } from "./keys";
import type {
  CreateOrderPaymentLinkRequest,
  CreateOrderPaymentLinkResponse,
  CreateOrderRequest,
  CreateOrderResponse,
} from "./models";

/**
 * `onSuccess` deliberately does no navigation/redirect — the response is a discriminated union
 * (`orderCreated` | `cartChanged`), and the caller must branch on `data.type` (see
 * `isOrderCreated` in ./models) to either proceed to payment or show a review/retry UI. Never
 * treat `cartChanged` as a thrown error.
 */
export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateOrderRequest) =>
      apiPost<CreateOrderResponse>(storePath("/orders"), body),
    // Matches "ordersInfinite", the query key useInfiniteOrders actually uses (orders/queries.ts)
    // — invalidateQueries matches by key PREFIX, so this must equal the real root, not a guess.
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ordersInfinite"] }),
  });
}

/** Payment is always a hosted redirect — `window.location.href = data.paymentLink` on success. */
export function useCreatePaymentLink(orderId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateOrderPaymentLinkRequest) =>
      apiPost<CreateOrderPaymentLinkResponse>(
        storePath(`/orders/${orderId}/payment-link`),
        body,
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: orderKeys.order(orderId) }),
  });
}
