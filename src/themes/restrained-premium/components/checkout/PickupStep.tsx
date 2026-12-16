import { useState } from "react";
import { apiErrorMessage } from "@core/api/client";
import { formatTimeWindow } from "@core/lib/format";
import type { CheckoutPickupType, GetCheckoutResponse, TimeWindow } from "@core/api/checkout/models";
import type { PatchCheckout } from "@core/api/checkout/helpers";
import { Button } from "@restrained/components/ui/Button";

export const METHOD_LABEL: Record<CheckoutPickupType, string> = {
  inStorePickup: "In-store pickup",
  curbside: "Curbside pickup",
  driveThrough: "Drive-through",
};

/** A recurring slot can have the same ID on multiple dates. Use both for selection and keys. */
function timeWindowKey(w: Pick<TimeWindow, "id" | "date">) {
  return `${w.id}::${w.date}`;
}

type Props = {
  data: GetCheckoutResponse;
  patchSettings: PatchCheckout;
  isPending: boolean;
  error: unknown;
  onAdvance: () => void;
  onBack: () => void;
};

export function PickupStep({ data, patchSettings, isPending, error, onAdvance, onBack }: Props) {
  // The demo supports pickup only. `delivery` is not a valid pickupType.
  const methods = data.options.deliveryMethods.items.filter(
    (m): m is { type: CheckoutPickupType } => m.type !== "delivery",
  );
  const [selected, setSelected] = useState<CheckoutPickupType | null>(
    data.settings.deliveryMethod?.pickupType ?? (methods.length === 1 ? methods[0].type : null),
  );
  // Show the ASAP message when the store offers no time windows.
  const timeWindows = data.options.timeWindows.items;
  const [selectedWindowKey, setSelectedWindowKey] = useState<string | null>(
    data.settings.timeWindow ? timeWindowKey(data.settings.timeWindow) : null,
  );

  async function handleContinue() {
    const timeWindow = timeWindows.find((w) => timeWindowKey(w) === selectedWindowKey) ?? null;
    try {
      await patchSettings({
        // `type` selects pickup; `pickupType` specifies the method.
        deliveryMethod: selected ? { type: "pickup", pickupType: selected } : null,
        timeWindow,
      });
      onAdvance();
    } catch {
      // surfaced below via `error`
    }
  }

  return (
    <div className="space-y-6">
      <p className="text-stone-700 leading-relaxed">How would you like to get your order?</p>
      <div className="space-y-2">
        {methods.map((m) => (
          <label
            key={m.type}
            className="flex items-center gap-3 border border-ink-950/15 px-4 py-3 cursor-pointer"
          >
            <input
              type="radio"
              name="deliveryMethod"
              checked={selected === m.type}
              onChange={() => setSelected(m.type)}
            />
            <span>{METHOD_LABEL[m.type] ?? m.type}</span>
          </label>
        ))}
      </div>

      {timeWindows.length === 0 ? (
        <p className="text-sm text-stone-500">We'll prepare your order as soon as it's ready.</p>
      ) : (
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.25em] text-stone-500">Pickup time</p>
          {timeWindows.map((w) => {
            const wKey = timeWindowKey(w);
            return (
              <label
                key={wKey}
                className="flex items-center gap-3 border border-ink-950/15 px-4 py-3 cursor-pointer"
              >
                <input
                  type="radio"
                  name="timeWindow"
                  checked={selectedWindowKey === wKey}
                  onChange={() => setSelectedWindowKey(wKey)}
                />
                <span>{w.isAsap ? "ASAP" : formatTimeWindow(w)}</span>
              </label>
            );
          })}
        </div>
      )}

      {error != null && <p className="text-sm text-red-700">{apiErrorMessage(error)}</p>}
      <div className="flex gap-4">
        <Button variant="secondary" onClick={onBack} className="flex-1">
          Back
        </Button>
        <Button
          onClick={handleContinue}
          disabled={isPending || (data.options.deliveryMethods.required && !selected)}
          className="flex-1"
        >
          {isPending ? "Saving…" : "Continue"}
        </Button>
      </div>
    </div>
  );
}
