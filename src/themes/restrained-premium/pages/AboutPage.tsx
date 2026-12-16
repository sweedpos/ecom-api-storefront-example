import { RevealOnScroll } from "@core/motion/RevealOnScroll";
import { KineticText } from "@core/motion/KineticText";

export default function AboutPage() {
  return (
    <article>
      <header className="container-max pt-20 md:pt-28 pb-16 grid grid-cols-1 md:grid-cols-12 gap-y-12 gap-x-10">
        <div className="md:col-span-9">
          <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
            Our story · Field notes · Vol. 07
          </p>
          <h1 className="font-display text-[clamp(3rem,10vw,10rem)] leading-[0.92] tracking-[-0.012em] mt-4 max-w-[16ch]">
            <KineticText
              text="Slow grown."
              as="span"
              className="block overflow-y-clip pr-2"
            />
            <KineticText
              text="Considered"
              as="span"
              className="block italic text-emerald-deep overflow-y-clip pr-3"
              delay={0.05}
            />
          </h1>
        </div>
        <aside className="md:col-span-3 md:border-l md:border-ink-950/15 md:pl-8 self-end">
          <p className="text-sm uppercase tracking-[0.3em] text-stone-500 mb-3">
            Index
          </p>
          <ol className="space-y-2 text-sm text-stone-700">
            <li>I · The thesis</li>
            <li>II · A short timeline</li>
            <li>III · House decisions</li>
          </ol>
        </aside>
      </header>

      <section className="bg-ink-950 text-bone-50">
        <div className="container-max py-24">
          <p className="text-sm uppercase tracking-[0.3em] opacity-60">I.</p>
          <p className="mt-4 font-display text-[clamp(2rem,5vw,4.5rem)] leading-[1.05] italic max-w-[24ch]">
            “We grow only as much as the land asks for”
          </p>
        </div>
      </section>

      <section className="container-max grid grid-cols-1 md:grid-cols-12 gap-12 py-24">
        <RevealOnScroll className="md:col-span-4">
          <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
            Founded
          </p>
          <p className="font-display text-3xl mt-2">2019 · Pacific NW</p>
          <p className="mt-6 text-stone-600 leading-relaxed">
            Two siblings, one farm outside Hood River, one shop. No multi-state
            operations, no private equity, no investors to make happy.
          </p>
        </RevealOnScroll>
        <RevealOnScroll
          delay={0.05}
          className="md:col-span-8 space-y-6 text-lg leading-relaxed text-stone-700"
        >
          <p>
            Sweed was started on a quiet patch of land outside Hood River. We
            grow small batches of cannabis the way our family grew apricots —
            slowly, with attention, and only as much as the land asks for.
          </p>
          <p>
            Everything here is single-source. Everything here is tested twice.
            We're not the loudest brand on the shelf, and that's the point.
          </p>
          <p className="font-display italic text-2xl text-ink-950 pt-4">
            Show up. Do the same things. Resist the urge to compound.
          </p>
        </RevealOnScroll>
      </section>

      <section className="container-max border-t border-ink-950/10 py-24">
        <div className="mb-12">
          <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
            II.
          </p>
          <h2 className="mt-4 font-display text-3xl md:text-5xl leading-[1.05]">
            A short timeline
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {[
            { year: "2019", text: "First three rooms in a converted barn." },
            { year: "2021", text: "First award for Bright Hour cultivar." },
            { year: "2023", text: "Flagship opens in NW Portland." },
            { year: "2025", text: "Single-origin extracts launch." },
          ].map((m, i) => (
            <RevealOnScroll key={m.year} delay={i * 0.06}>
              <p className="font-display text-5xl md:text-6xl">{m.year}</p>
              <p className="mt-3 text-stone-600 leading-relaxed">{m.text}</p>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      <section className="container-max border-t border-ink-950/10 py-24">
        <div className="mb-12">
          <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
            III.
          </p>
          <h2 className="mt-4 font-display text-3xl md:text-5xl leading-[1.05]">
            Decisions we don't relitigate
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-12 gap-x-16">
          {[
            {
              h: "Single source",
              t: "Everything on this site is grown by us, on the same land, under the same lights, by the same team.",
            },
            {
              h: "Six weeks of cure",
              t: "In glass, with daily burping at first. A fast cure pays back fast and tastes worse forever.",
            },
            {
              h: "Lab tested twice",
              t: "Internally during cure, then at an independent state-licensed lab. COAs are linked on every variant.",
            },
            {
              h: "Owner operated",
              t: "No multi-state operations, no private equity. Two siblings, one farm, one shop.",
            },
          ].map((d, i) => (
            <RevealOnScroll key={d.h} delay={i * 0.05} className="border-t border-ink-950/15 pt-6">
              <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
                {String(i + 1).padStart(2, "0")} —
              </p>
              <p className="font-display text-3xl mt-2">{d.h}</p>
              <p className="mt-4 text-stone-700 leading-relaxed max-w-md">
                {d.t}
              </p>
            </RevealOnScroll>
          ))}
        </div>
      </section>
    </article>
  );
}
