import { useEffect, useRef } from "react";

/**
 * Lets the user grab a horizontal scroll container with the mouse and
 * fling it. Touch already scrolls natively, so the hook is desktop-only.
 *
 * Returns a ref to attach to the scrollable element. The hook also flags
 * the element with `data-grabbing` while a drag is in progress so callers
 * can swap cursors via CSS.
 */
export function useDragScroll<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let down = false;
    let moved = false;
    let startX = 0;
    let startScroll = 0;

    let captured = false;
    let pid = 0;

    const onDown = (e: PointerEvent) => {
      // Ignore right / middle clicks; let interactive children handle their own.
      if (e.button !== 0) return;
      down = true;
      moved = false;
      captured = false;
      pid = e.pointerId;
      startX = e.clientX;
      startScroll = el.scrollLeft;
      // Defer pointer capture until we're sure this is a drag — capturing
      // on every pointerdown swallows click events on child anchors.
    };

    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 4) {
        moved = true;
        try {
          el.setPointerCapture(e.pointerId);
          captured = true;
        } catch {
          /* ignore */
        }
        el.dataset.grabbing = "true";
      }
      if (moved) el.scrollLeft = startScroll - dx;
    };

    const release = () => {
      if (!down) return;
      down = false;
      if (captured) {
        try {
          el.releasePointerCapture(pid);
        } catch {
          // ignore
        }
        captured = false;
      }
      delete el.dataset.grabbing;
    };

    // Suppress click on child anchors/buttons after a real drag — without
    // this, a small drag turns into navigation.
    const onClickCapture = (e: MouseEvent) => {
      if (moved) {
        e.stopPropagation();
        e.preventDefault();
        moved = false;
      }
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
    el.addEventListener("click", onClickCapture, true);

    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", release);
      el.removeEventListener("pointercancel", release);
      el.removeEventListener("click", onClickCapture, true);
    };
  }, []);

  return ref;
}
