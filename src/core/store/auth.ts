import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UsersToken } from "@core/api/users/models";
import { useServerCart } from "./serverCart";

type AuthState = {
  token: UsersToken | null;
  userId: string | null;
  setToken: (token: UsersToken, userId: string) => void;
  clear: () => void;
};

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      userId: null,
      setToken: (token, userId) => set({ token, userId }),
      // The `current` cart requires a bearer token. Clear its ID whenever the
      // session ends, including on sign-out, token expiry or a failed auth check.
      clear: () => {
        useServerCart.getState().clear();
        set({ token: null, userId: null });
      },
    }),
    {
      name: "ostara.auth.v1",
    },
  ),
);

export function selectIsAuthenticated(s: AuthState) {
  return s.token?.tokenType === "auth" && !!s.userId && s.userId !== "current";
}
