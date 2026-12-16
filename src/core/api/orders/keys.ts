import { config } from "../client";

export const orderKeys = {
  order: (orderId: string) => ["order", config.storeId, orderId] as const,
};
