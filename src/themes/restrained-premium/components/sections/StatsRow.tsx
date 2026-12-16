import { RevealOnScroll } from "@core/motion/RevealOnScroll";
import { Counter } from "@core/motion/Counter";

const stats = [
  { value: "94%", label: "Lab-tested batch consistency", note: "Across 2025" },
  { value: "42", label: "Days from harvest to shelf", note: "Six-week cure" },
  { value: "1,247", label: "Independent lab analyses run", note: "Last 12 months" },
  { value: "18", label: "Cultivars on rotation", note: "Since 2019" },
];

export function StatsRow() {
  return (
    <section className="container-max py-24 border-t border-ink-950/10">
      <h2 className="font-display text-3xl md:text-5xl leading-[1.05] max-w-3xl mb-14">
        What we measure, and what we don't
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-12 gap-x-10">
        {stats.map((s, i) => (
          <RevealOnScroll key={s.label} delay={i * 0.05}>
            <div className="border-t border-ink-950/15 pt-5 flex flex-col gap-4">
              <Counter
                value={s.value}
                duration={2}
                className="font-display text-[clamp(3.5rem,7vw,6.5rem)] leading-[0.95] text-emerald-deep"
              />
              <p className="text-stone-700 leading-snug text-base max-w-[24ch]">
                {s.label}
              </p>
              <p className="text-base text-stone-500">{s.note}</p>
            </div>
          </RevealOnScroll>
        ))}
      </div>
    </section>
  );
}
