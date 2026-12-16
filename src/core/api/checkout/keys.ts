import { config } from "../client";

export const checkoutKeys = {
  checkout: (cartId: string) => ["cartCheckout", config.storeId, cartId] as const,
};
