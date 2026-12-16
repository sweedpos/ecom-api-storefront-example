import { useEffect, useMemo, useRef } from "react";
import { Link } from "react-router";
import { useAuth, selectIsAuthenticated } from "@core/store/auth";
import { useInfiniteOrders } from "@core/api/orders/queries";
import { formatMoney, formatTimeWindow } from "@core/lib/format";
import { ORDER_STATUS_LABEL } from "@bold/pages/OrderPage";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function OrdersPage() {
  const isAuthenticated = useAuth(selectIsAuthenticated);
  const userId = useAuth((s) => s.userId);
  const {
    data,
    isPending,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteOrders(isAuthenticated ? userId : null);

  const items = useMemo(() => data?.pages.flatMap((p) => p.items) ?? [], [data]);

  // Same scroll-end intersect pattern as CatalogPage's own infinite list.
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        }
      },
      { rootMargin: "800px 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <section className="container-max py-20 md:py-28 max-w-2xl">
      <p className="text-mono text-sm text-acid">▶ ORDERS</p>
      <h1 className="font-display font-black italic tracking-[-0.02em] text-5xl mt-4 leading-[0.95]">
        Your orders
      </h1>

      {!isAuthenticated ? (
        <div className="mt-12 space-y-6">
          <p className="text-bone-50/80 leading-relaxed">You're not signed in.</p>
          <Link
            to="/demo/bold/signin"
            className="inline-block text-mono text-sm text-acid hover:text-bone-50"
            data-cursor="hover"
          >
            SIGN IN →
          </Link>
        </div>
      ) : isPending ? (
        <p className="mt-12 text-stone-400">Loading orders…</p>
      ) : isError ? (
        <p className="mt-12 text-bone-50/80 leading-relaxed">
          We couldn't load your orders. Please try again shortly.
        </p>
      ) : items.length === 0 ? (
        <p className="mt-12 text-bone-50/80 leading-relaxed">You haven't placed any orders yet.</p>
      ) : (
        <div className="mt-12 space-y-4">
          {items.map((order) => (
            <Link
              key={order.id}
              to={`/demo/bold/orders/${order.id}`}
              className="block border border-ink-700 bg-ink-900 px-5 py-4 hover:border-acid transition-colors"
              data-cursor="hover"
            >
              <div className="flex items-baseline justify-between">
                <p className="text-mono text-[12px] uppercase tracking-[0.25em] text-stone-400">
                  ORDER {order.number}
                </p>
                <p className="text-mono text-[12px] uppercase tracking-[0.25em] text-acid">
                  {ORDER_STATUS_LABEL[order.status.type] ?? order.status.type}
                </p>
              </div>
              <div className="mt-2 flex items-baseline justify-between text-sm text-bone-50">
                <span>
                  {order.itemsQuantity} item{order.itemsQuantity === 1 ? "" : "s"} ·{" "}
                  {order.timeWindow
                    ? order.timeWindow.isAsap
                      ? "ASAP"
                      : formatTimeWindow(order.timeWindow)
                    : formatDate(order.timeTracking.createdAt)}
                </span>
                <span className="tabular-nums">{formatMoney(order.priceTotal, "USD")}</span>
              </div>
            </Link>
          ))}

          <div ref={sentinelRef} className="h-px" aria-hidden />

          {isFetchingNextPage && (
            <p className="text-center text-mono text-[12px] text-acid animate-[acid-flicker_1s_ease-in-out_infinite]">
              ▶ LOADING MORE
            </p>
          )}
          {!hasNextPage && (
            <p className="text-center text-mono text-[12px] text-stone-400">◼ END OF ORDERS</p>
          )}
        </div>
      )}
    </section>
  );
}
