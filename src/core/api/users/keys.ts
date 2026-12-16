import { config } from "../client";

export const userKeys = {
  profile: (userId: string) => ["userProfile", config.storeId, userId] as const,
  settings: (userId: string) => ["userSettings", config.storeId, userId] as const,
  introspect: () => ["introspect", config.storeId] as const,
};
