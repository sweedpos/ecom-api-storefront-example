import { Link } from "react-router";
import { RevealOnScroll } from "@core/motion/RevealOnScroll";

const milestones = [
  { year: "2019", text: "Three rooms in a converted barn outside Hood River." },
  { year: "2021", text: "First independent award for Bright Hour." },
  { year: "2023", text: "Flagship opens in NW Portland." },
  { year: "2025", text: "Single-origin extracts launch." },
];

export function StoryTimeline() {
  return (
    <section className="container-max py-24 border-t border-ink-950/10">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-4">
          <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
            Our story
          </p>
          <h2 className="font-display text-4xl md:text-5xl mt-3 leading-[1.05]">
            Six years of slow.
          </h2>
          <Link
            to="/demo/light/about"
            className="inline-block mt-6 text-sm uppercase tracking-[0.3em] hover:text-emerald-deep"
          >
            Read in full →
          </Link>
        </div>
        <ol className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-8">
          {milestones.map((m, i) => (
            <RevealOnScroll key={m.year} delay={i * 0.05}>
              <li className="border-t border-ink-950/15 pt-5">
                <p className="font-display text-4xl">{m.year}</p>
                <p className="mt-3 text-stone-700 leading-relaxed">{m.text}</p>
              </li>
            </RevealOnScroll>
          ))}
        </ol>
      </div>
    </section>
  );
}
