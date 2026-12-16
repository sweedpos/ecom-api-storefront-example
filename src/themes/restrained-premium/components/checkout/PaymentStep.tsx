import { useState } from "react";
import { apiErrorMessage } from "@core/api/client";
import type { GetCheckoutResponse, PaymentMethodType } from "@core/api/checkout/models";
import type { PatchCheckout } from "@core/api/checkout/helpers";
import { Button } from "@restrained/components/ui/Button";

export const METHOD_LABEL: Record<PaymentMethodType, string> = {
  payOnSite: "Pay on pickup",
  aeropay: "Aeropay",
  stronghold: "Stronghold",
  kindTap: "KindTap",
};

type Props = {
  data: GetCheckoutResponse;
  patchSettings: PatchCheckout;
  isPending: boolean;
  error: unknown;
  onAdvance: () => void;
  onBack: () => void;
};

export function PaymentStep({ data, patchSettings, isPending, error, onAdvance, onBack }: Props) {
  const methods = data.options.paymentMethods.items;
  const [selected, setSelected] = useState<PaymentMethodType | null>(
    data.settings.paymentMethod?.type ?? (methods.length === 1 ? methods[0].type : null),
  );

  async function handleContinue() {
    try {
      await patchSettings({ paymentMethod: selected ? { type: selected } : null });
      onAdvance();
    } catch {
      // surfaced below via `error`
    }
  }

  return (
    <div className="space-y-6">
      <p className="text-stone-700 leading-relaxed">How would you like to pay?</p>
      <div className="space-y-2">
        {methods.map((m) => (
          <label
            key={m.type}
            className="flex items-center gap-3 border border-ink-950/15 px-4 py-3 cursor-pointer"
          >
            <input
              type="radio"
              name="paymentMethod"
              checked={selected === m.type}
              onChange={() => setSelected(m.type)}
            />
            <span>{METHOD_LABEL[m.type] ?? m.type}</span>
          </label>
        ))}
      </div>

      {error != null && <p className="text-sm text-red-700">{apiErrorMessage(error)}</p>}
      <div className="flex gap-4">
        <Button variant="secondary" onClick={onBack} className="flex-1">
          Back
        </Button>
        <Button
          onClick={handleContinue}
          disabled={isPending || (data.options.paymentMethods.required && !selected)}
          className="flex-1"
        >
          {isPending ? "Saving…" : "Continue"}
        </Button>
      </div>
    </div>
  );
}
