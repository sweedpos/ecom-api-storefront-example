import { useParams } from "react-router";
import { formatMoney, formatTimeWindow } from "@core/lib/format";
import { apiErrorMessage } from "@core/api/client";
import { useOrder } from "@core/api/orders/queries";
import { useCreatePaymentLink } from "@core/api/orders/mutations";
import type {
  OrderPaymentStatus,
  OrderPaymentTransactionStatus,
  OrderStatusType,
} from "@core/api/orders/models";
import { Button } from "@bold/components/ui/Button";
import { ReceiptRow } from "@bold/components/checkout/ReviewStep";
import { METHOD_LABEL as PICKUP_METHOD_LABEL } from "@bold/components/checkout/PickupStep";
import { METHOD_LABEL as PAYMENT_METHOD_LABEL } from "@bold/components/checkout/PaymentStep";

/** Also reused by OrdersPage.tsx's order-history list cards. */
export const ORDER_STATUS_LABEL: Record<OrderStatusType, string> = {
  placed: "Placed",
  packing: "Packing",
  packed: "Packed",
  actionRequired: "Action required",
  readyForPickup: "Ready for pickup",
  outForDelivery: "Out for delivery",
  onTheWay: "On the way",
  pickedUp: "Picked up",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const PAYMENT_STATUS_LABEL: Record<OrderPaymentTransactionStatus, string> = {
  pending: "Payment pending",
  rejected: "Payment rejected",
  completed: "Paid",
};

const PAYMENT_ORDER_STATUS_LABEL: Record<OrderPaymentStatus, string> = {
  notPaid: "Not paid",
  authorized: "Authorized",
  paid: "Paid",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export default function OrderPage() {
  const { orderId } = useParams();
  // Function form: TanStack re-evaluates this against the query's OWN latest fetched data on
  // every completed fetch, so polling stops on its own once the transaction resolves — no
  // separate "is pending" state computed outside the query, which would have no value before the
  // first fetch even resolves.
  const { data, isPending, isError } = useOrder(orderId, {
    refetchInterval: (query) => (query.state.data?.order.payment?.transaction?.status === "pending" ? 3000 : false),
  });
  const order = data?.order;
  const createPaymentLink = useCreatePaymentLink(orderId ?? "");

  // This page is guest-accessible by opaque id, so a stale/expired/mistyped link is expected
  // input, not an edge case — without this branch, isPending resolves to false on a 404/error
  // while `order` stays undefined, leaving the user on "Loading order…" forever.
  if (isError) {
    return (
      <section className="container-max py-24 text-center text-stone-400">
        We couldn't find that order. The link may be incorrect or the order no longer exists.
      </section>
    );
  }

  if (isPending || !order) {
    return (
      <section className="container-max py-24 text-center text-stone-400">Loading order…</section>
    );
  }

  const pendingTransaction = order.payment?.transaction?.status === "pending";
  // Use the order's payment eligibility and status. Do not offer a second
  // payment link while a transaction is pending.
  const needsPayment =
    order.payment != null &&
    order.payment.isOnlinePaymentAvailable &&
    order.payment.status !== "paid" &&
    !pendingTransaction;

  function handlePayNow() {
    createPaymentLink.mutate(
      { redirectUrl: window.location.href },
      { onSuccess: (link) => { window.location.href = link.paymentLink; } },
    );
  }

  return (
    <section className="container-max py-20 max-w-2xl">
      <p className="text-mono text-[12px] uppercase tracking-[0.3em] text-acid">▶ ORDER {order.number}</p>
      <h1 className="font-display font-black italic uppercase tracking-[-0.02em] text-5xl mt-4 leading-[0.95] text-bone-50">
        {ORDER_STATUS_LABEL[order.status.type] ?? order.status.type}
      </h1>
      {order.status.reason && <p className="mt-2 text-sm text-stone-400">{order.status.reason}</p>}

      <div className="mt-10 space-y-8">
        <section className="space-y-2">
          <p className="text-mono text-[12px] uppercase tracking-[0.25em] text-stone-400">Placed</p>
          <p className="text-sm text-bone-50">{formatDate(order.timeTracking.createdAt)}</p>
        </section>

        <section className="space-y-2">
          <p className="text-mono text-[12px] uppercase tracking-[0.25em] text-stone-400">Fulfillment</p>
          <p className="text-sm text-bone-50">
            {order.deliveryMethod.type === "pickup"
              ? PICKUP_METHOD_LABEL[order.deliveryMethod.pickupType as keyof typeof PICKUP_METHOD_LABEL] ??
                order.deliveryMethod.pickupType
              : order.deliveryMethod.type}
            {order.timeWindow
              ? ` · ${order.timeWindow.isAsap ? "ASAP" : formatTimeWindow(order.timeWindow)}`
              : ""}
          </p>
        </section>

        {order.payment && (
          <section className="space-y-3">
            <p className="text-mono text-[12px] uppercase tracking-[0.25em] text-stone-400">Payment</p>
            <p className="text-sm text-bone-50">
              {PAYMENT_METHOD_LABEL[order.payment.methodType as keyof typeof PAYMENT_METHOD_LABEL] ??
                order.payment.methodType}
              {` · ${PAYMENT_ORDER_STATUS_LABEL[order.payment.status]}`}
            </p>
            {createPaymentLink.isError && (
              <p className="text-sm text-scarlet">{apiErrorMessage(createPaymentLink.error)}</p>
            )}
            {needsPayment && (
              <Button
                variant="primary"
                onClick={handlePayNow}
                disabled={createPaymentLink.isPending}
                className="w-full"
              >
                {createPaymentLink.isPending ? "Redirecting…" : "Pay now"}
              </Button>
            )}
            {pendingTransaction && (
              <p className="text-sm text-stone-400">Checking for payment confirmation…</p>
            )}
            {order.payment.transaction?.status === "rejected" && (
              <p className="text-sm text-scarlet">
                {PAYMENT_STATUS_LABEL.rejected} — please try again.
              </p>
            )}
          </section>
        )}

        <section className="space-y-2 border-t border-ink-700 pt-6">
          <p className="text-mono text-[12px] uppercase tracking-[0.25em] text-acid">▶ ORDER SUMMARY</p>
          <div className="space-y-2">
            {order.receipt.items.map((item, i) => (
              <ReceiptRow key={i} item={item} />
            ))}
          </div>
          <div className="border-t border-ink-700 pt-4 flex items-baseline justify-between">
            <span className="text-mono text-[12px] uppercase tracking-[0.25em] text-acid">Total</span>
            <span className="font-display font-black italic tracking-[-0.02em] text-3xl text-bone-50 tabular-nums">
              {formatMoney(order.receipt.total, "USD")}
            </span>
          </div>
        </section>
      </div>
    </section>
  );
}
