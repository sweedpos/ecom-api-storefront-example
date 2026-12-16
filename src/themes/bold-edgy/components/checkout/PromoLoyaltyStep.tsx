import { useState } from "react";
import { useAuth, selectIsAuthenticated } from "@core/store/auth";
import { apiErrorMessage } from "@core/api/client";
import { formatMoney } from "@core/lib/format";
import type { GetCheckoutResponse } from "@core/api/checkout/models";
import type { PatchCheckout } from "@core/api/checkout/helpers";
import { Button } from "@bold/components/ui/Button";

type Props = {
  data: GetCheckoutResponse;
  patchSettings: PatchCheckout;
  isPending: boolean;
  error: unknown;
  onAdvance: () => void;
  onBack: () => void;
};

export function PromoLoyaltyStep({ data, patchSettings, isPending, error, onAdvance, onBack }: Props) {
  const isAuthenticated = useAuth(selectIsAuthenticated);
  const [codeInput, setCodeInput] = useState("");
  const [codes, setCodes] = useState<string[]>(data.settings.promoCodes ?? []);
  const [loyaltyPoints, setLoyaltyPoints] = useState<number | null>(data.settings.loyaltyPoints ?? null);

  function addCode() {
    const trimmed = codeInput.trim();
    if (!trimmed || codes.includes(trimmed)) return;
    setCodes((c) => [...c, trimmed]);
    setCodeInput("");
  }

  function removeCode(code: string) {
    setCodes((c) => c.filter((x) => x !== code));
  }

  async function handleContinue() {
    try {
      await patchSettings({
        promoCodes: codes,
        loyaltyPoints: isAuthenticated ? loyaltyPoints : null,
      });
      onAdvance();
    } catch {
      // surfaced below via `error`
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <p className="text-bone-50/80 leading-relaxed">Have a promo code?</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addCode();
          }}
          className="flex border border-ink-700 bg-ink-950"
        >
          <input
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            placeholder="SWEED10"
            className="min-w-0 flex-1 bg-transparent px-3 py-2.5 outline-none text-sm text-bone-50 placeholder:text-stone-500"
          />
          <button
            type="submit"
            disabled={!codeInput.trim()}
            className="shrink-0 whitespace-nowrap px-4 text-mono text-[12px] uppercase tracking-[0.25em] text-bone-50 hover:bg-acid hover:text-ink-950 transition-colors disabled:opacity-40"
          >
            Add
          </button>
        </form>
        {codes.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {codes.map((code) => (
              <li
                key={code}
                className="flex items-center gap-2 border border-ink-700 px-3 py-1 text-sm text-bone-50"
              >
                {code}
                <button
                  type="button"
                  onClick={() => removeCode(code)}
                  className="text-stone-400 hover:text-acid"
                  aria-label={`Remove ${code}`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="flex items-baseline justify-between text-sm border-t border-ink-700 pt-3">
          <span className="text-stone-400">Discount</span>
          <span className="font-medium text-acid tabular-nums">
            −{formatMoney(data.receipt.totals.discount, "USD")}
          </span>
        </div>
      </div>

      {isAuthenticated && data.loyalty.presets.length > 0 && (
        <div className="space-y-3">
          <p className="text-mono text-[12px] uppercase tracking-[0.25em] text-stone-400">
            Redeem loyalty points
          </p>
          <div className="flex flex-wrap gap-2">
            {/* null keeps the points already applied to the cart, so “None” sends 0. */}
            <button
              type="button"
              onClick={() => setLoyaltyPoints(0)}
              className={`border px-4 py-2 text-sm ${
                !loyaltyPoints
                  ? "border-acid bg-acid text-ink-950"
                  : "border-ink-700 text-bone-50"
              }`}
            >
              None
            </button>
            {data.loyalty.presets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setLoyaltyPoints(preset)}
                className={`border px-4 py-2 text-sm ${
                  loyaltyPoints === preset
                    ? "border-acid bg-acid text-ink-950"
                    : "border-ink-700 text-bone-50"
                }`}
              >
                {preset} pts
              </button>
            ))}
          </div>
        </div>
      )}

      {error != null && <p className="text-sm text-scarlet">{apiErrorMessage(error)}</p>}
      <div className="flex gap-4">
        <Button variant="secondary" onClick={onBack} className="flex-1">
          Back
        </Button>
        <Button onClick={handleContinue} disabled={isPending} className="flex-1">
          {isPending ? "Saving…" : "Continue"}
        </Button>
      </div>
    </div>
  );
}
