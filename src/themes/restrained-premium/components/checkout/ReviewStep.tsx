import { formatMoney, formatTimeWindow } from "@core/lib/format";
import { apiErrorMessage } from "@core/api/client";
import type { GetCheckoutResponse } from "@core/api/checkout/models";
import type { ReceiptItem } from "@core/api/shared";
import { Button } from "@restrained/components/ui/Button";
import { METHOD_LABEL as PICKUP_METHOD_LABEL } from "./PickupStep";
import { METHOD_LABEL as PAYMENT_METHOD_LABEL } from "./PaymentStep";

type EditableStep = "contacts" | "pickup" | "payment" | "promo";

type Props = {
  data: GetCheckoutResponse;
  onEdit: (kind: EditableStep) => void;
  onBack: () => void;
  onPlaceOrder: () => void;
  isPlacingOrder: boolean;
  placeOrderError: unknown;
};

/** Also reused by OrderPage.tsx to render an order's own `receipt.items` — same `ReceiptItem` shape. */
export function ReceiptRow({ item }: { item: ReceiptItem }) {
  if (item.type === "group") {
    return (
      <div className="text-sm">
        <div className="flex items-baseline justify-between font-medium">
          <span>{item.title}</span>
          <span>{item.value}</span>
        </div>
        <div className="pl-4 space-y-1 mt-1">
          {item.items.map((sub, i) => (
            <div key={i} className="flex items-baseline justify-between text-stone-500">
              <span>{sub.title}</span>
              <span>{sub.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-baseline justify-between text-sm">
      <span className="text-stone-600">{item.title}</span>
      <span>{item.value}</span>
    </div>
  );
}

export function ReviewStep({
  data,
  onEdit,
  onBack,
  onPlaceOrder,
  isPlacingOrder,
  placeOrderError,
}: Props) {
  const { settings, guest, receipt } = data;

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <div className="flex items-baseline justify-between">
          <p className="text-sm uppercase tracking-[0.25em] text-stone-500">Contact</p>
          <button onClick={() => onEdit("contacts")} className="text-sm underline">
            Edit
          </button>
        </div>
        <p className="text-sm">{guest ? `${guest.firstName} ${guest.lastName}` : "Your account"}</p>
        {guest && <p className="text-sm text-stone-500">{guest.email} · {guest.phone}</p>}
      </section>

      <section className="space-y-2">
        <div className="flex items-baseline justify-between">
          <p className="text-sm uppercase tracking-[0.25em] text-stone-500">Pickup</p>
          <button onClick={() => onEdit("pickup")} className="text-sm underline">
            Edit
          </button>
        </div>
        <p className="text-sm">
          {settings.deliveryMethod
            ? PICKUP_METHOD_LABEL[settings.deliveryMethod.pickupType] ?? settings.deliveryMethod.pickupType
            : "Not selected"}
          {settings.timeWindow
            ? ` · ${settings.timeWindow.isAsap ? "ASAP" : formatTimeWindow(settings.timeWindow)}`
            : ""}
        </p>
      </section>

      <section className="space-y-2">
        <div className="flex items-baseline justify-between">
          <p className="text-sm uppercase tracking-[0.25em] text-stone-500">Payment</p>
          <button onClick={() => onEdit("payment")} className="text-sm underline">
            Edit
          </button>
        </div>
        <p className="text-sm">
          {settings.paymentMethod
            ? PAYMENT_METHOD_LABEL[settings.paymentMethod.type] ?? settings.paymentMethod.type
            : "Not selected"}
        </p>
      </section>

      <section className="space-y-2">
        <div className="flex items-baseline justify-between">
          <p className="text-sm uppercase tracking-[0.25em] text-stone-500">Promo & loyalty</p>
          <button onClick={() => onEdit("promo")} className="text-sm underline">
            Edit
          </button>
        </div>
        <p className="text-sm">
          {settings.promoCodes.length > 0 ? settings.promoCodes.join(", ") : "No promo codes"}
          {settings.loyaltyPoints ? ` · ${settings.loyaltyPoints} pts redeemed` : ""}
        </p>
      </section>

      <section className="space-y-2 border-t border-ink-950/10 pt-6">
        <p className="text-sm uppercase tracking-[0.25em] text-stone-500">Order summary</p>
        <div className="space-y-2">
          {receipt.items.map((item, i) => (
            <ReceiptRow key={i} item={item} />
          ))}
        </div>
        <div className="border-t border-ink-950/10 pt-4 flex items-baseline justify-between">
          <span className="text-sm uppercase tracking-[0.25em] text-stone-500">Total</span>
          <span className="font-display text-3xl">{formatMoney(receipt.totals.total, "USD")}</span>
        </div>
      </section>

      {placeOrderError != null && (
        <p className="text-sm text-red-700">{apiErrorMessage(placeOrderError)}</p>
      )}
      <div className="flex gap-4">
        <Button variant="secondary" onClick={onBack} className="flex-1">
          Back
        </Button>
        <Button onClick={onPlaceOrder} disabled={isPlacingOrder} className="flex-1">
          {isPlacingOrder ? "Placing order…" : "Place order"}
        </Button>
      </div>
    </div>
  );
}
