import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useScrollLock } from "@core/lib/scrollLock";
import { useFocusTrap } from "@core/lib/useFocusTrap";
import { cn } from "@core/lib/cn";

export function Drawer({
  open,
  onClose,
  side = "right",
  children,
  width = "440px",
  ariaLabel,
}: {
  open: boolean;
  onClose: () => void;
  side?: "right" | "left";
  children: ReactNode;
  width?: string;
  ariaLabel?: string;
}) {
  useScrollLock(open);
  const trapRef = useFocusTrap<HTMLElement>(open);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) {
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }
  }, [open, onClose]);

  // Render to document.body so the fixed-position drawer escapes any
  // ancestor `backdrop-filter` / `transform` containing block.
  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
        >
          <motion.div
            className="absolute inset-0 bg-ink-950/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
          />
          <motion.aside
            ref={trapRef}
            tabIndex={-1}
            className={cn(
              "absolute top-0 bottom-0 bg-bone-50 shadow-elevated flex flex-col overflow-y-auto overscroll-contain outline-none",
              side === "right" ? "right-0 rounded-l-3xl" : "left-0 rounded-r-3xl",
            )}
            data-lenis-prevent
            // Always leave a 16px gutter on the opposite edge on mobile so
            // the drawer's rounded corner has somewhere to breathe instead
            // of being flush against the viewport edge.
            style={{ width: `min(${width}, calc(100vw - 16px))` }}
            initial={{ x: side === "right" ? "100%" : "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: side === "right" ? "100%" : "-100%" }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            {children}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
