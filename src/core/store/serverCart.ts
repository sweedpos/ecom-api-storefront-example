import { create } from "zustand";
import { persist } from "zustand/middleware";

type ServerCartState = {
  cartId: string | null;
  setCartId: (cartId: string | null) => void;
  clear: () => void;
};

export const useServerCart = create<ServerCartState>()(
  persist(
    (set) => ({
      cartId: null,
      setCartId: (cartId) => set({ cartId }),
      clear: () => set({ cartId: null }),
    }),
    {
      name: "ostara.serverCartId.v1",
      // Persist guest IDs only. `current` refers to the active account, so
      // useServerCartSync resolves it from the session on reload.
      partialize: (state) => ({ cartId: state.cartId === "current" ? null : state.cartId }),
    },
  ),
);
