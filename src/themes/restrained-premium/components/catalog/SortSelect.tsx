import { useEffect, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@core/lib/cn";

export const SORT_OPTIONS = [
  { id: "popularityDesc", label: "Most popular" },
  { id: "priceAsc", label: "Price · low to high" },
  { id: "priceDesc", label: "Price · high to low" },
  { id: "alphabeticalAsc", label: "Name · A → Z" },
  { id: "alphabeticalDesc", label: "Name · Z → A" },
  { id: "createdDesc", label: "Newest first" },
] as const;

export type SortId = (typeof SORT_OPTIONS)[number]["id"];

/**
 * Editorial dropdown — replaces the native <select> popup so that the
 * panel inherits the bone surface, emerald accent and Fraunces /
 * Inter type pair instead of the OS chrome.
 */
export function SortSelect({
  value,
  onChange,
  hideLabelOnMobile = false,
}: {
  value: SortId;
  onChange: (v: SortId) => void;
  hideLabelOnMobile?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const current = SORT_OPTIONS.find((o) => o.id === value) ?? SORT_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    function onDocPointer(e: PointerEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onDocPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDocPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative inline-flex items-center gap-3">
      <span
        className={cn(
          "text-sm uppercase tracking-[0.25em] text-stone-500",
          hideLabelOnMobile && "hidden md:inline",
        )}
      >
        Sort
      </span>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        data-cursor="hover"
        className={cn(
          "inline-flex items-center gap-2 h-9 px-4 rounded-full border transition-colors duration-200",
          open
            ? "border-emerald-deep text-emerald-deep bg-bone-100"
            : "border-ink-950/15 text-ink-950 hover:border-emerald-deep hover:text-emerald-deep",
        )}
      >
        <span className="text-base">{current.label}</span>
        <ChevronDown
          className={cn("h-4 w-4 transition-transform", open && "rotate-180")}
          strokeWidth={1.4}
        />
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute right-0 top-full mt-2 z-30 min-w-[240px] bg-bone-50 border border-ink-950/12 rounded-2xl shadow-elevated overflow-hidden"
        >
          {SORT_OPTIONS.map((o) => {
            const active = o.id === value;
            return (
              <li key={o.id} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(o.id);
                    setOpen(false);
                  }}
                  data-cursor="hover"
                  className={cn(
                    "w-full text-left px-5 py-3 text-base transition-colors duration-150 inline-flex items-center justify-between gap-4",
                    active
                      ? "bg-emerald-deep text-bone-50"
                      : "text-ink-950 hover:bg-bone-100",
                  )}
                >
                  <span>{o.label}</span>
                  {active && <Check className="h-4 w-4" strokeWidth={1.6} />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
