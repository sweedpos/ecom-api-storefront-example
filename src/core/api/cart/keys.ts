import { config } from "../client";

export const cartKeys = {
  cart: (cartId: string) => ["cart", config.storeId, cartId] as const,
  items: (cartId: string) => ["cartItems", config.storeId, cartId] as const,
};
