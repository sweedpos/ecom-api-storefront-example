import { useEffect } from "react";
import { useAuth } from "@core/store/auth";
import { useIntrospect } from "./users/queries";

/**
 * Validates a persisted token on app load. Zustand's `persist` middleware already rehydrates
 * `ostara.auth.v1` from localStorage before first paint — that part needs no code. What's
 * missing without this hook: a persisted token could be past `expiresAt`, or revoked
 * server-side, and the app would keep treating the user as signed in until the next failed
 * request elsewhere stumbles into it. Mount once near the app root, alongside
 * `useServerCartSync`.
 *
 * Two checks, cheapest first:
 *  1. `expiresAt` already in the past → clear immediately, no network call.
 *  2. Otherwise, `GET /auth/introspect` — a 401/403 (`client.ts`'s 401 auto-clear already
 *     handles this path) or a success body with no `userId` claim means the token is dead
 *     server-side even though it looks unexpired locally (revoked, clock drift).
 */
export function useAuthGate() {
  const token = useAuth((s) => s.token);
  const clear = useAuth((s) => s.clear);

  const expired = !!token && new Date(token.expiresAt).getTime() <= Date.now();

  useEffect(() => {
    if (token && expired) clear();
  }, [token, expired, clear]);

  const { data } = useIntrospect(!!token && !expired);

  useEffect(() => {
    if (token && !expired && data && !data.userId) clear();
  }, [token, expired, data, clear]);
}
