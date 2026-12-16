import { AnimatePresence, motion } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useScrollLock } from "@core/lib/scrollLock";
import { useFocusTrap } from "@core/lib/useFocusTrap";
import { cn } from "@core/lib/cn";

export function Modal({
  open,
  onClose,
  children,
  ariaLabel,
  className,
  closeOnBackdrop = true,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  ariaLabel?: string;
  className?: string;
  closeOnBackdrop?: boolean;
}) {
  useScrollLock(open);
  const trapRef = useFocusTrap<HTMLDivElement>(open);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && closeOnBackdrop) onClose();
    }
    if (open) {
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }
  }, [open, onClose, closeOnBackdrop]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 grid place-items-center p-4 overflow-y-auto overscroll-contain"
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
        >
          <motion.div
            className="absolute inset-0 bg-ink-950/55 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => closeOnBackdrop && onClose()}
          />
          <motion.div
            ref={trapRef}
            tabIndex={-1}
            className={cn(
              "relative bg-bone-50 shadow-elevated max-w-lg w-full max-h-[calc(100vh-2rem)] overflow-y-auto overscroll-contain rounded-3xl outline-none",
              className,
            )}
            data-lenis-prevent
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
