import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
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
 * Custom dropdown — native <select> popups inherit OS chrome and break
 * the bold visual language. Built as a button + absolutely-positioned
 * panel so we can paint the same square-edged ink/acid surface as the
 * rest of the storefront.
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
          "text-mono text-[12px] uppercase tracking-[0.25em] text-stone-400",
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
          "inline-flex items-center gap-2 h-9 px-4 border text-mono text-[12px] uppercase tracking-[0.15em] transition-colors duration-200",
          open
            ? "border-acid text-acid"
            : "border-ink-700 text-bone-50 hover:border-acid hover:text-acid",
        )}
      >
        {current.label}
        <ChevronDown
          className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")}
          strokeWidth={1.6}
        />
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute right-0 top-full mt-2 z-30 min-w-[220px] bg-ink-900 border border-acid shadow-[0_12px_40px_rgb(0_0_0_/_0.6)]"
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
                    "w-full text-left px-4 py-2.5 text-mono text-[12px] uppercase tracking-[0.12em] transition-colors duration-150",
                    active
                      ? "bg-acid text-ink-950 font-bold"
                      : "text-bone-50 hover:bg-ink-800 hover:text-acid",
                  )}
                >
                  <span className="inline-flex items-center gap-2">
                    <span aria-hidden className={active ? "text-ink-950" : "text-acid"}>
                      ▶
                    </span>
                    {o.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
