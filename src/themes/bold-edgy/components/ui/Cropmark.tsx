import { cn } from "@core/lib/cn";

/**
 * Decorative corner cropmark for the bold-edgy theme. Drawn as a 3×3
 * box with two of its borders inked in the accent colour so it reads
 * as a printer registration mark — a recurring brutalist motif on
 * cards, map frames, hero overlays, and dialog chrome.
 *
 * Use the standalone `<Cropmark>` to place a single corner with
 * absolute positioning, or `<CropmarkFrame>` to drop all four corners
 * at once on an already-positioned parent.
 */
export type CropmarkAccent = "acid" | "scarlet" | "bone";

// Resolve accent colors from the theme palette in tokens.css.
const accentColour: Record<CropmarkAccent, string> = {
  acid: "var(--color-acid)",
  scarlet: "var(--color-scarlet)",
  bone: "var(--color-bone-50)",
};

export function Cropmark({
  className,
  rotate,
  accent = "acid",
}: {
  /** Tailwind positioning classes (e.g. "top-2 left-2"). */
  className: string;
  /** Which corner: 0 = top-left, 90 = top-right, 180 = bottom-right, -90 = bottom-left. */
  rotate: 0 | 90 | 180 | -90;
  accent?: CropmarkAccent;
}) {
  const color = accentColour[accent];
  return (
    <span
      aria-hidden
      className={cn("absolute h-3 w-3 pointer-events-none", className)}
      style={{
        borderStyle: "solid",
        borderColor: color,
        borderTopWidth: rotate === 0 || rotate === 90 ? 1 : 0,
        borderLeftWidth: rotate === 0 || rotate === -90 ? 1 : 0,
        borderRightWidth: rotate === 90 || rotate === 180 ? 1 : 0,
        borderBottomWidth: rotate === -90 || rotate === 180 ? 1 : 0,
      }}
    />
  );
}

// Static class lookups — Tailwind's JIT can't resolve template-string
// classes at build time, so we enumerate the supported inset values.
const insetClasses = {
  "1": {
    tl: "top-1 left-1",
    tr: "top-1 right-1",
    bl: "bottom-1 left-1",
    br: "bottom-1 right-1",
  },
  "2": {
    tl: "top-2 left-2",
    tr: "top-2 right-2",
    bl: "bottom-2 left-2",
    br: "bottom-2 right-2",
  },
  "3": {
    tl: "top-3 left-3",
    tr: "top-3 right-3",
    bl: "bottom-3 left-3",
    br: "bottom-3 right-3",
  },
} as const;

/** Drops all four corner cropmarks at once. Parent must be `relative`. */
export function CropmarkFrame({
  accent = "acid",
  inset = "2",
}: {
  accent?: CropmarkAccent;
  inset?: keyof typeof insetClasses;
}) {
  const slot = insetClasses[inset];
  return (
    <>
      <Cropmark className={slot.tl} rotate={0} accent={accent} />
      <Cropmark className={slot.tr} rotate={90} accent={accent} />
      <Cropmark className={slot.bl} rotate={-90} accent={accent} />
      <Cropmark className={slot.br} rotate={180} accent={accent} />
    </>
  );
}
