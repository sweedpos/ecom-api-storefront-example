import { create } from "zustand";

/**
 * Tiny store that drives the floating AI Picker popover. The actual
 * wizard markup lives per-theme, but every page in both themes uses
 * this single hook to mount/dismiss the floating button + sheet.
 */
type AiPickerState = {
  open: boolean;
  openPicker: () => void;
  closePicker: () => void;
  togglePicker: () => void;
};

export const useAiPicker = create<AiPickerState>((set) => ({
  open: false,
  openPicker: () => set({ open: true }),
  closePicker: () => set({ open: false }),
  togglePicker: () => set((s) => ({ open: !s.open })),
}));
