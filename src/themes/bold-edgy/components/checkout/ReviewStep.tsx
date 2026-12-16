import { formatMoney, formatTimeWindow } from "@core/lib/format";
import { apiErrorMessage } from "@core/api/client";
import type { GetCheckoutResponse } from "@core/api/checkout/models";
import type { ReceiptItem } from "@core/api/shared";
import { Button } from "@bold/components/ui/Button";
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
        <div className="flex items-baseline justify-between font-medium text-bone-50">
          <span>{item.title}</span>
          <span>{item.value}</span>
        </div>
        <div className="pl-4 space-y-1 mt-1">
          {item.items.map((sub, i) => (
            <div key={i} className="flex items-baseline justify-between text-stone-400">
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
      <span className="text-stone-400">{item.title}</span>
      <span className="text-bone-50">{item.value}</span>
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
          <p className="text-mono text-[12px] uppercase tracking-[0.25em] text-stone-400">Contact</p>
          <button onClick={() => onEdit("contacts")} className="text-sm text-acid underline">
            Edit
          </button>
        </div>
        <p className="text-sm text-bone-50">
          {guest ? `${guest.firstName} ${guest.lastName}` : "Your account"}
        </p>
        {guest && <p className="text-sm text-stone-400">{guest.email} · {guest.phone}</p>}
      </section>

      <section className="space-y-2">
        <div className="flex items-baseline justify-between">
          <p className="text-mono text-[12px] uppercase tracking-[0.25em] text-stone-400">Pickup</p>
          <button onClick={() => onEdit("pickup")} className="text-sm text-acid underline">
            Edit
          </button>
        </div>
        <p className="text-sm text-bone-50">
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
          <p className="text-mono text-[12px] uppercase tracking-[0.25em] text-stone-400">Payment</p>
          <button onClick={() => onEdit("payment")} className="text-sm text-acid underline">
            Edit
          </button>
        </div>
        <p className="text-sm text-bone-50">
          {settings.paymentMethod
            ? PAYMENT_METHOD_LABEL[settings.paymentMethod.type] ?? settings.paymentMethod.type
            : "Not selected"}
        </p>
      </section>

      <section className="space-y-2">
        <div className="flex items-baseline justify-between">
          <p className="text-mono text-[12px] uppercase tracking-[0.25em] text-stone-400">
            Promo & loyalty
          </p>
          <button onClick={() => onEdit("promo")} className="text-sm text-acid underline">
            Edit
          </button>
        </div>
        <p className="text-sm text-bone-50">
          {settings.promoCodes.length > 0 ? settings.promoCodes.join(", ") : "No promo codes"}
          {settings.loyaltyPoints ? ` · ${settings.loyaltyPoints} pts redeemed` : ""}
        </p>
      </section>

      <section className="space-y-2 border-t border-ink-700 pt-6">
        <p className="text-mono text-[12px] uppercase tracking-[0.25em] text-acid">▶ ORDER SUMMARY</p>
        <div className="space-y-2">
          {receipt.items.map((item, i) => (
            <ReceiptRow key={i} item={item} />
          ))}
        </div>
        <div className="border-t border-ink-700 pt-4 flex items-baseline justify-between">
          <span className="text-mono text-[12px] uppercase tracking-[0.25em] text-acid">Total</span>
          <span className="font-display font-black italic tracking-[-0.02em] text-3xl text-bone-50 tabular-nums">
            {formatMoney(receipt.totals.total, "USD")}
          </span>
        </div>
      </section>

      {placeOrderError != null && (
        <p className="text-sm text-scarlet">{apiErrorMessage(placeOrderError)}</p>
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
