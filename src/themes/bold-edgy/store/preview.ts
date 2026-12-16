import { create } from "zustand";

type PreviewState = {
  productId: string | null;
  open: (productId: string) => void;
  close: () => void;
};

/**
 * Lightweight global state for the bold theme's "open product as side
 * drawer" behaviour. Keeping it out of the URL so it doesn't fight with
 * the catalog's own ?q= and ?sort= search params.
 */
export const usePreview = create<PreviewState>((set) => ({
  productId: null,
  open: (productId) => set({ productId }),
  close: () => set({ productId: null }),
}));
