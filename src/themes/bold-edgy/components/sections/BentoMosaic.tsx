import { RevealOnScroll } from "@core/motion/RevealOnScroll";
import { Counter } from "@core/motion/Counter";

type Tile =
  | { kind: "stat"; value: string; label: string }
  | { kind: "quote"; text: string; author: string }
  | { kind: "headline"; eyebrow: string; text: string }
  | { kind: "swatch"; tone: "ink" | "emerald" | "bone"; label: string };

const tiles: Tile[] = [
  {
    kind: "headline",
    eyebrow: "House thesis",
    text: "Show up. Do the same things. Resist the urge to compound.",
  },
  { kind: "stat", value: "94%", label: "Lab consistency · batch over batch" },
  {
    kind: "swatch",
    tone: "emerald",
    label: "No. 04 — Bright Hour",
  },
  {
    kind: "quote",
    text: "We grow only as much as the land asks for.",
    author: "Maren Olafsen, co-founder",
  },
  { kind: "stat", value: "1,247", label: "Independent lab analyses · 2025" },
];

// 12 cols × 6 rows.
// Top row (rows 1-3): headline (7) + stat A (5)
// Bottom row (rows 4-6): swatch (3) + quote (5) + stat B (4)
const tileSpan = [
  "col-span-6 row-span-3 md:col-span-7 md:row-span-3",
  "col-span-6 row-span-3 md:col-span-5 md:row-span-3",
  "col-span-3 row-span-3 md:col-span-3 md:row-span-3",
  "col-span-6 row-span-3 md:col-span-5 md:row-span-3",
  "col-span-3 row-span-3 md:col-span-4 md:row-span-3",
];

export function BentoMosaic() {
  return (
    <section className="container-max py-24">
      <h2 className="font-display text-4xl md:text-5xl mb-10">
        From the bench
      </h2>

      <div className="grid grid-cols-6 md:grid-cols-12 grid-rows-[repeat(6,minmax(80px,1fr))] gap-3 auto-rows-fr">
        {tiles.map((t, i) => (
          <RevealOnScroll
            key={i}
            delay={i * 0.04}
            variant="fade-up"
            className={tileSpan[i] ?? ""}
          >
            <Tile tile={t} />
          </RevealOnScroll>
        ))}
      </div>
    </section>
  );
}

function Tile({ tile }: { tile: Tile }) {
  switch (tile.kind) {
    case "stat":
      return (
        <div className="w-full h-full bg-bone-100 p-6 md:p-10 flex flex-col justify-center gap-4">
          <Counter
            value={tile.value}
            duration={2}
            className="font-display text-[clamp(3.5rem,8vw,7rem)] leading-[0.95] text-emerald-deep"
          />
          <p className="text-base uppercase tracking-[0.25em] text-stone-500 max-w-[22ch]">
            {tile.label}
          </p>
        </div>
      );
    case "quote":
      return (
        <div className="w-full h-full bg-ink-950 text-bone-50 p-6 md:p-10 flex flex-col justify-between gap-6">
          <p className="font-display text-2xl md:text-4xl italic leading-snug max-w-[20ch]">
            “{tile.text}”
          </p>
          <p className="text-base uppercase tracking-[0.25em] opacity-70">
            {tile.author}
          </p>
        </div>
      );
    case "headline":
      return (
        <div className="w-full h-full bg-stone-300/30 p-6 md:p-12 flex flex-col justify-between gap-6">
          <p className="text-sm uppercase tracking-[0.3em] text-stone-600">
            {tile.eyebrow}
          </p>
          <p className="font-display text-3xl md:text-6xl leading-[1.05] max-w-[20ch]">
            {tile.text}
          </p>
        </div>
      );
    case "swatch": {
      const toneClass =
        tile.tone === "emerald"
          ? "bg-emerald-deep text-ink-950" // emerald-deep = acid in bold; needs ink text
          : tile.tone === "ink"
          ? "bg-ink-950 text-bone-50"
          : "bg-bone-100 text-ink-950";
      return (
        <div
          className={
            "w-full h-full p-6 md:p-8 flex flex-col justify-between gap-6 " +
            toneClass
          }
        >
          <span className="text-sm uppercase tracking-[0.3em] opacity-70">
            Sweed
          </span>
          <span className="font-display text-2xl md:text-3xl italic leading-tight">
            {tile.label}
          </span>
        </div>
      );
    }
  }
}
