import { cn } from "@core/lib/cn";

type Tone = "ink" | "emerald" | "bone" | "stone" | "auto";

const toneClass: Record<Exclude<Tone, "auto">, string> = {
  ink: "bg-ink-950 text-bone-50",
  // Bold remaps emerald-deep → acid; pair it with dark ink for contrast.
  emerald: "bg-emerald-deep text-ink-950",
  bone: "bg-bone-100 text-ink-950",
  stone: "bg-stone-300/50 text-ink-950",
};

const autoTones: Exclude<Tone, "auto">[] = ["bone", "ink", "emerald", "stone"];

function pickTone(seed: string | number): Exclude<Tone, "auto"> {
  const s = String(seed);
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) >>> 0;
  }
  return autoTones[h % autoTones.length];
}

/**
 * Typographic "image" stand-in. Renders a coloured panel with a serif label —
 * use anywhere a real photo would otherwise fall back to a stock placeholder.
 */
export function Swatch({
  label,
  caption,
  seed,
  tone = "auto",
  className,
  size = "md",
}: {
  label?: string;
  caption?: string;
  seed?: string | number;
  tone?: Tone;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const resolved =
    tone === "auto" ? pickTone(seed ?? label ?? "ostara") : tone;
  const sizeClass =
    size === "lg"
      ? "text-5xl md:text-7xl"
      : size === "sm"
      ? "text-2xl"
      : "text-3xl md:text-4xl";

  return (
    <div
      className={cn(
        "relative w-full h-full overflow-hidden flex flex-col justify-between p-6 md:p-8",
        toneClass[resolved],
        className,
      )}
    >
      <span className="text-sm uppercase tracking-[0.3em] opacity-70">
        Sweed
      </span>
      {label && (
        <span
          className={cn(
            "font-display italic leading-[0.95] tracking-tight",
            sizeClass,
          )}
        >
          {label}
        </span>
      )}
      {caption && (
        <span className="text-sm uppercase tracking-[0.3em] opacity-70">
          {caption}
        </span>
      )}
    </div>
  );
}
