import { useInfiniteQuery, useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { apiGet, config, storePath } from "../client";
import { orderKeys } from "./keys";
import type { GetOrderResponse, GetOrdersResponse } from "./models";

const PAGE_SIZE = 20;

/**
 * Order history as one ever-growing list, same pattern as `useInfiniteProducts` (`../queries.ts`)
 * — OrdersPage renders the flattened pages and triggers `fetchNextPage` on scroll-end intersect.
 * `userId` only differentiates the cache entry client-side — the request itself carries no
 * userId, it's scoped by whatever bearer token is attached (see ../client.ts).
 */
export function useInfiniteOrders(userId: string | null) {
  return useInfiniteQuery({
    queryKey: ["ordersInfinite", config.storeId, userId ?? ""] as const,
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      apiGet<GetOrdersResponse>(storePath("/orders"), {
        "Pagination.Page": pageParam,
        "Pagination.PageSize": PAGE_SIZE,
      }),
    getNextPageParam: (last, all) => {
      const total = last.totalItems ?? 0;
      const loaded = all.reduce((s, p) => s + p.items.length, 0);
      return loaded < total ? all.length + 1 : undefined;
    },
    enabled: !!userId,
  });
}

/**
 * `refetchInterval` defaults to `false` (no polling). Accepts the same type `useQuery` itself
 * does — including the function form `(query) => number | false` — so OrderPage can derive the
 * interval from THIS query's own latest fetched data (e.g. keep polling while
 * `query.state.data?.order.payment?.transaction?.status === "pending"`) without a chicken-and-egg
 * problem: a plain boolean computed from `data` outside this hook can't exist before the first
 * fetch resolves, but the function form is re-evaluated by TanStack against the query's own state
 * on every completed fetch, so it naturally stops polling once the status is no longer pending —
 * no manual interval teardown needed.
 */
export function useOrder(
  orderId: string | undefined,
  options?: { refetchInterval?: UseQueryOptions<GetOrderResponse>["refetchInterval"] },
) {
  return useQuery({
    queryKey: orderKeys.order(orderId ?? ""),
    queryFn: () => apiGet<GetOrderResponse>(storePath(`/orders/${orderId}`)),
    enabled: !!orderId,
    refetchInterval: options?.refetchInterval ?? false,
  });
}
