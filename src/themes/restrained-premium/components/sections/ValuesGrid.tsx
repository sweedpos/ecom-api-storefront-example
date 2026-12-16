import { RevealOnScroll } from "@core/motion/RevealOnScroll";
import { Sprout, FlaskRound, Leaf, ScrollText } from "lucide-react";

const values = [
  {
    icon: Sprout,
    title: "Single source",
    text: "Everything on this site is grown by us, on the same patch of land, under the same lights, by the same team.",
  },
  {
    icon: FlaskRound,
    title: "Tested twice",
    text: "Internally during cure, then at an independent state-licensed lab. COAs are linked on every product page.",
  },
  {
    icon: Leaf,
    title: "Slow grown",
    text: "We finish a room before we start the next one. Six-week cure in glass. No shortcuts in cure or trim.",
  },
  {
    icon: ScrollText,
    title: "Owner-operated",
    text: "No multi-state operations. No private equity. Two siblings, one farm, one shop.",
  },
];

export function ValuesGrid() {
  return (
    <section className="container-max py-24 border-t border-ink-950/10">
      <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
        How we work
      </p>
      <h2 className="font-display text-4xl md:text-5xl mt-3 max-w-3xl">
        Decisions we don't relitigate.
      </h2>

      <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-12">
        {values.map((v, i) => {
          const Icon = v.icon;
          return (
            <RevealOnScroll key={v.title} delay={i * 0.05}>
              <Icon className="h-7 w-7 text-emerald-deep" strokeWidth={1.2} />
              <p className="font-display text-2xl mt-4">{v.title}</p>
              <p className="mt-3 text-stone-600 leading-relaxed">{v.text}</p>
            </RevealOnScroll>
          );
        })}
      </div>
    </section>
  );
}
