/**
 * Checkout options wrap each list in `{ required, items }`. Pickup windows may be empty.
 * Each interval uses `from` and `to` (HH:mm:ss). A slot ID can repeat across dates,
 * so both themes use `(id, date)` for selection and React keys.
 */
import type { CartItemChange, ReceiptItem } from "../shared";

export type DeliveryType = "pickup";
export type DeliveryMethod = "inStorePickup" | "curbside" | "driveThrough" | "delivery";
/**
 * Narrower than `DeliveryMethod` on purpose: `"delivery"` can appear in
 * `options.deliveryMethods.items[].type`, but the checkout PATCH rejects it as
 * `settings.deliveryMethod.pickupType` (400). This wizard supports pickup only,
 * so the Pickup step filters out `"delivery"` options.
 */
export type CheckoutPickupType = "inStorePickup" | "curbside" | "driveThrough";
export type PaymentMethodType = "payOnSite" | "aeropay" | "stronghold" | "kindTap";
export type LoyaltyPointsRedemptionType = string;

export type TimeWindow = {
  /** NOT globally unique on its own — see this file's header comment. Combine with `date`. */
  id: string;
  date: string;
  interval: { from?: string; to?: string };
  isAsap: boolean;
};

export type CheckoutDeliveryMethodOption = { type: DeliveryMethod };
export type CheckoutPaymentMethod = { type: PaymentMethodType };

/** `required` indicates whether the shopper must select an option. */
export type CheckoutOptionList<T> = { required: boolean; items: T[] };

export type CheckoutOptions = {
  deliveryMethods: CheckoutOptionList<CheckoutDeliveryMethodOption>;
  timeWindows: CheckoutOptionList<TimeWindow>;
  paymentMethods: CheckoutOptionList<CheckoutPaymentMethod>;
};

/** Guest contact for checking out an anonymous cart without signing in. All fields required. */
export type GuestCustomer = {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  birthDate: string; // yyyy-MM-dd
};

/**
 * `type` identifies the fulfillment type and `pickupType` selects a specific method,
 * e.g. `{ type: "pickup", pickupType: "inStorePickup" }`.
 */
export type CheckoutSettingsDeliveryMethod = { type: DeliveryType; pickupType: CheckoutPickupType };

export type CheckoutSettings = {
  deliveryMethod?: CheckoutSettingsDeliveryMethod | null;
  timeWindow?: TimeWindow | null;
  paymentMethod?: { type: PaymentMethodType } | null;
  /** Always the FULL list — an update replaces stored codes wholesale; [] clears them. */
  promoCodes: string[];
  /** `null` keeps the points already applied to the cart; `0` clears them. */
  loyaltyPoints?: number | null;
  notes?: string | null;
};

export type CheckoutReceiptTotals = { total: number; base: number; discount: number; subtotal: number };

export type CheckoutReceipt = {
  totals: CheckoutReceiptTotals;
  // Amount remaining to reach the minimum order, when provided.
  deliveryThresholds: { amountLeftForMinOrder?: number | null };
  items: ReceiptItem[];
};

export type CheckoutLoyalty = {
  pointsRedemptionType: LoyaltyPointsRedemptionType;
  presets: number[];
  pointsCap?: number | null;
  points?: number | null;
};
export type CheckoutLoyaltySettings = Omit<CheckoutLoyalty, "pointsRedemptionType">;

export type GetCheckoutResponse = {
  options: CheckoutOptions;
  settings: CheckoutSettings;
  guest?: GuestCustomer | null;
  receipt: CheckoutReceipt;
  loyalty: CheckoutLoyalty;
  /** Detected since the cart was last seen; empty when nothing changed. Surface as real UI. */
  itemChanges: CartItemChange[];
};

export type UpdateCheckoutRequest = {
  /** Send every member — null members leave the stored value unchanged. */
  settings: CheckoutSettings;
  guest?: GuestCustomer | null;
};

export type UpdateCheckoutResponse = {
  settings: CheckoutSettings;
  guest?: GuestCustomer | null;
  receipt: CheckoutReceipt;
  loyalty: CheckoutLoyaltySettings;
  itemChanges: CartItemChange[];
};
