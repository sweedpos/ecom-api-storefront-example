import { motion, useMotionValue } from "framer-motion";
import { useEffect, useState } from "react";

export function SoftCursor() {
  const [enabled, setEnabled] = useState(false);
  const [touched, setTouched] = useState(false);
  const [hovering, setHovering] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);

  useEffect(() => {
    if (typeof window === "undefined") return;
    // Honor `(pointer: fine)` on first paint. DevTools mobile emulation
    // doesn't change this media query, so we ALSO listen for real touch
    // events below and kill the cursor as soon as one fires — this is
    // what kept leaving a stuck dot on touch devices that synthesise
    // mouse events alongside the touch.
    const supportsFinePointer = window.matchMedia("(pointer: fine)").matches;
    setEnabled(supportsFinePointer);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    function onTouch() {
      setTouched(true);
    }
    window.addEventListener("touchstart", onTouch, { passive: true });
    return () => window.removeEventListener("touchstart", onTouch);
  }, []);

  const active = enabled && !touched;

  useEffect(() => {
    if (!active) return;
    document.documentElement.dataset.softCursor = "on";
    function onMove(e: MouseEvent) {
      x.set(e.clientX);
      y.set(e.clientY);
      // `<input type="date">`'s calendar-picker icon is a UA-shadow pseudo-element with
      // no DOM node of its own — `mouseover`'s target never changes to "the icon", it
      // stays the host <input> across its whole width. Track cursor x against the
      // input's right edge instead, continuously, so the circle only grows over the
      // icon itself (the part that actually opens the picker popover) and not the
      // rest of the field.
      const dateInput = (e.target as HTMLElement | null)?.closest?.(
        'input[type="date"]',
      ) as HTMLElement | null;
      if (dateInput) {
        const rect = dateInput.getBoundingClientRect();
        const iconZoneWidth = 28;
        setHovering(e.clientX >= rect.right - iconZoneWidth && e.clientX <= rect.right);
      }
    }
    function onOver(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      // Date inputs are handled continuously in onMove above — mouseover's coarse
      // "did the target element change" firing can't express "which part of it".
      if (target?.closest?.('input[type="date"]')) return;
      const closest = target?.closest?.(
        "[data-cursor='hover'], a, button, [role='button']",
      );
      setHovering(!!closest);
    }
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseover", onOver);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      delete document.documentElement.dataset.softCursor;
    };
  }, [active, x, y]);

  if (!active) return null;

  // Dot cursor with per-surface inversion. `mix-blend-mode: difference`
  // on a white dot inverts whatever pixel it sits on, so the cursor
  // stays readable across bone, ink, emerald, acid — anything the user
  // hovers over — without us tracking a per-section color.
  return (
    <motion.div
      className="pointer-events-none fixed top-0 left-0 z-[100]"
      style={{ x, y, mixBlendMode: "difference" }}
    >
      <motion.div
        style={{ background: "#ffffff", borderRadius: "9999px" }}
        animate={{
          width: hovering ? 56 : 12,
          height: hovering ? 56 : 12,
          x: hovering ? -28 : -6,
          y: hovering ? -28 : -6,
        }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      />
    </motion.div>
  );
}
