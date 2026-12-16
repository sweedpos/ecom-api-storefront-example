import { useState } from "react";
import { Link } from "react-router";
import type { CartItemChange } from "@core/api/shared";

/**
 * Non-blocking by design: there's no API field to "acknowledge" a change, and the condition is
 * easy to trigger routinely (concurrent cart edits, stock/price shifts, or even this wizard's
 * own promo-code PATCH recomputing the receipt) — blocking would be repeated friction with no
 * real resolution step. The review step always shows the current, correct receipt regardless.
 */
export function CartChangedBanner({ itemChanges }: { itemChanges: CartItemChange[] }) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed || itemChanges.length === 0) return null;

  return (
    <div className="mt-6 border border-amber-500/40 bg-ink-900 p-4 space-y-3">
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm font-medium text-amber-400">Your bag changed since you started checkout</p>
        <button
          onClick={() => setDismissed(true)}
          className="text-sm text-amber-400/70 hover:text-amber-400"
          aria-label="Dismiss"
        >
          ×
        </button>
      </div>
      <ul className="space-y-1 text-sm text-amber-300/90">
        {itemChanges.map((change, i) => (
          <li key={i}>
            {change.variant.name}
            {change.qty && change.qty.previous !== change.qty.current && (
              <span> — quantity {change.qty.previous} → {change.qty.current}</span>
            )}
            {change.price && change.price.previous !== change.price.current && (
              <span> — price changed</span>
            )}
          </li>
        ))}
      </ul>
      <Link to="/demo/bold/cart" className="text-sm underline text-amber-400">
        Review your bag
      </Link>
    </div>
  );
}
