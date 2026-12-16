import type { CheckoutSettings, GetCheckoutResponse, GuestCustomer, UpdateCheckoutRequest } from "./models";

/** Signature every wizard step (both themes) uses to advance checkout. Each update sends the
 *  last-known settings with that step's changes: the API expects every field, and `null`
 *  leaves the stored value unchanged. */
export type PatchCheckout = (
  overrides: Partial<CheckoutSettings>,
  guestOverride?: GuestCustomer | null,
) => Promise<void>;

/** Keep existing guest details when a checkout step updates only the settings.
 * The contacts step can replace them or explicitly clear them with `null`. */
export function buildCheckoutUpdate(
  data: GetCheckoutResponse,
  overrides: Partial<CheckoutSettings>,
  guestOverride?: GuestCustomer | null,
): UpdateCheckoutRequest {
  const guest = guestOverride !== undefined ? guestOverride : (data.guest ?? null);
  const settings: CheckoutSettings = { ...data.settings, ...overrides };
  if (guest) {
    // Guest checkout requires omitting loyaltyPoints, even when the value is null.
    delete settings.loyaltyPoints;
  }
  return { settings, guest };
}
