import { useEffect, useRef } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
  "[contenteditable='true']",
].join(",");

/**
 * Keep Tab/Shift+Tab focus inside the referenced container while
 * `active` is true. On mount the first focusable element receives
 * focus; on unmount focus returns to the element that opened the
 * overlay. Modal/Drawer mount this so screen-reader and keyboard
 * users can't escape the dialog without dismissing it.
 *
 * Implementation notes:
 *  • If the container has no focusable children, focus is parked
 *    on the container itself (requires tabIndex={-1} on the ref).
 *  • A pointerdown outside the container is allowed — the host
 *    component handles backdrop click separately.
 */
export function useFocusTrap<T extends HTMLElement>(active: boolean) {
  const ref = useRef<T | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const root = ref.current;
    if (!root) return;

    returnFocusRef.current = document.activeElement as HTMLElement | null;

    // Park initial focus inside the trap. Prefer the first focusable
    // descendant; fall back to the container itself.
    const focusables = Array.from(
      root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
    ).filter((el) => el.offsetParent !== null);
    if (focusables[0]) {
      focusables[0].focus({ preventScroll: true });
    } else {
      root.focus({ preventScroll: true });
    }

    function onKey(e: KeyboardEvent) {
      if (e.key !== "Tab") return;
      const list = Array.from(
        root!.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => el.offsetParent !== null);
      if (list.length === 0) {
        e.preventDefault();
        return;
      }
      const first = list[0];
      const last = list[list.length - 1];
      const current = document.activeElement as HTMLElement | null;

      // Standard cycle: shift+Tab on first → wrap to last, Tab on last
      // → wrap to first. If focus is outside (e.g. address bar swallowed
      // it), pull it back into the trap.
      if (!current || !root!.contains(current)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus({ preventScroll: true });
        return;
      }
      if (e.shiftKey && current === first) {
        e.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!e.shiftKey && current === last) {
        e.preventDefault();
        first.focus({ preventScroll: true });
      }
    }

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      // Restore focus to whatever opened us, if it's still alive.
      const target = returnFocusRef.current;
      if (target && document.contains(target)) {
        target.focus({ preventScroll: true });
      }
    };
  }, [active]);

  return ref;
}
