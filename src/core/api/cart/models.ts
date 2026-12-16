import type { ImageRef } from "../models";
import type { WireSaleType } from "../shared";

export type CartSettingsUpdate = { saleType: WireSaleType; isResident: boolean };

export type CreateCartItem = { purchaseKey: string; quantity: number };

export type CreateCartRequest = { settings: CartSettingsUpdate; items?: CreateCartItem[] };
export type CreateCartResponse = { id: string; items: CreateCartItem[] };

export type CartItemQuantity = { current: number; available: number; reserved: number };
export type CartItemPrices = { base: number; discounted?: number | null };
export type CartItemPromotions = { appliedIds: string[] };

export type CartCheckoutAvailabilityState = "available" | "unavailable";
export type CartCheckoutUnavailableReason =
  | "unknown"
  | "limits"
  | "saleTypeMismatch"
  | "exclusiveAccessRequired"
  | "outOfStock";

export type CartCheckoutAvailability = {
  state: CartCheckoutAvailabilityState;
  reasons: CartCheckoutUnavailableReason[];
};

export type CartItemModel = {
  purchaseKey: string;
  productId: string;
  variantId: string;
  quantity: CartItemQuantity;
  prices: CartItemPrices;
  promotions: CartItemPromotions;
  checkoutAvailability: { state: CartCheckoutAvailabilityState; reasons: string[] };
};

export type CartSettingsModel = { saleType: WireSaleType; isResident: boolean };

export type CartDiscountCap = { value: number; type: "money" | "percent" };
export type CartTotalsModel = {
  base: number;
  discounted?: number | null;
  discount?: number | null;
  discountCap?: CartDiscountCap | null;
};

export type CartPromotionsModel = {
  appliedIds: string[];
  recommendedIds: string[];
  upsellAppliedIds: string[];
  upsellRecommendedIds: string[];
};

export type CartRestrictionLimit = {
  name: string;
  unit: string;
  maxAmount: number;
  usedAmount: number;
};
export type CartRestrictionsModel = { limits: CartRestrictionLimit[] };

export type CartModel = {
  id: string;
  items: CartItemModel[];
  settings: CartSettingsModel;
  checkoutAvailability: CartCheckoutAvailability;
  totals: CartTotalsModel;
  promotions: CartPromotionsModel;
  restrictions: CartRestrictionsModel;
};

export type CartRelationsModel = {
  products: {
    id: string;
    name: string;
    attributes: { categoryId: string; brandId?: string | null };
    variants: { id: string; name: string; images: ImageRef[] }[];
  }[];
  promotions: { id: string; shortName: string }[];
  categories: { id: string; name: string }[];
  brands: { id: string; name: string }[];
};

export type GetCartResponse = { cart: CartModel; relations: CartRelationsModel };

export type GetCartItemsResponse = {
  items: { purchaseKey: string; quantity: CartItemQuantity }[];
};

export type UpdateCartItem = { purchaseKey: string; quantityDelta: number };
export type UpdateCartItemsRequest = { items: UpdateCartItem[] };
export type UpdateCartItemsResponse = { items: UpdateCartItem[] };

export type UpdateCartSettingsRequest = { settings: CartSettingsUpdate };

export type CartTransferMode = "merge" | "replace";
export type TransferCartRequest = { sourceCartId: string; mode?: CartTransferMode };
