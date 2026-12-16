import { create } from "zustand";

/**
 * Tracks quantities for purchase keys that were just added to the cart but aren't in the
 * server-cart query cache yet — either because no cart exists at all yet (a brand-new
 * anonymous/authenticated cart), or because the cart exists but this specific item has never
 * been in it before. Either way, `useUpdateCartItems`'s optimistic patch has nothing to update
 * (it only bumps items already present in the cache — see its own docstring), so there'd be no
 * visible feedback at all until the real PATCH/POST and its follow-up GET land.
 *
 * Deliberately a shared store, not local component state: the same "new item, no cache entry
 * yet" gap affects every surface that shows a quantity or count (PDP, catalog quick-add, the
 * header badge) — a component-local `useState` would only make ONE of those surfaces optimistic,
 * not all of them at once.
 */
type PendingCartAddsState = {
  pending: Record<string, number>;
  setPending: (purchaseKey: string, quantity: number) => void;
  clearPending: (purchaseKey: string) => void;
};

export const usePendingCartAdds = create<PendingCartAddsState>((set) => ({
  pending: {},
  setPending: (purchaseKey, quantity) =>
    set((s) => ({ pending: { ...s.pending, [purchaseKey]: quantity } })),
  clearPending: (purchaseKey) =>
    set((s) => {
      if (!(purchaseKey in s.pending)) return s;
      const next = { ...s.pending };
      delete next[purchaseKey];
      return { pending: next };
    }),
}));
