import { useQuery } from "@tanstack/react-query";
import { apiGet, storePath } from "../client";
import { userKeys } from "./keys";
import type { GetUserResponse, GetUserSettingsResponse, IntrospectResponse } from "./models";

/** `userId` may be the literal string `"current"` while signed in with a registration token. */
export function useUserProfile(userId: string | null) {
  return useQuery({
    queryKey: userKeys.profile(userId ?? ""),
    queryFn: () => apiGet<GetUserResponse>(storePath(`/users/${userId}`)),
    enabled: !!userId,
  });
}

/** Account settings are read-only in the demo. */
export function useUserSettings(userId: string | null) {
  return useQuery({
    queryKey: userKeys.settings(userId ?? ""),
    queryFn: () => apiGet<GetUserSettingsResponse>(storePath(`/users/${userId}/settings`)),
    enabled: !!userId,
  });
}

/** Validates the current bearer token; used to confirm a persisted token is still live. */
export function useIntrospect(enabled: boolean) {
  return useQuery({
    queryKey: userKeys.introspect(),
    queryFn: () => apiGet<IntrospectResponse>(storePath("/auth/introspect")),
    enabled,
  });
}
