import { motion } from "framer-motion";
import { Counter } from "@core/motion/Counter";

const STATS = [
  { num: "94%", label: "BATCH CONSISTENCY", footnote: "ACROSS 2025" },
  { num: "42", label: "DAYS HARVEST→SHELF", footnote: "SIX-WEEK CURE" },
  { num: "1,247", label: "INDEPENDENT LAB ANALYSES", footnote: "12-MO ROLLING" },
  { num: "18", label: "CULTIVARS ON ROTATION", footnote: "SINCE 2019" },
] as const;

/** Four-up numerical "lab spec" row with animated counters. */
export function LabSpec() {
  return (
    <section className="bg-ink-950 text-bone-50 border-b border-ink-700 relative">
      <div className="container-max py-24 md:py-32">
        <div className="flex items-baseline justify-between mb-12">
          <p className="text-mono text-sm text-acid">▶ LAB / 2026.04</p>
          <p className="text-mono text-sm text-stone-400 hidden md:block">◼ TELEMETRY</p>
        </div>
        <h2 className="font-display font-black uppercase italic tracking-[-0.02em] text-5xl md:text-7xl text-bone-50 leading-[0.9] mb-16">
          Numbers
          <br />
          <span className="text-acid">don't lie</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-y-12 gap-x-10">
          {STATS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{
                duration: 0.6,
                delay: i * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="border-t-2 border-acid pt-5 relative"
            >
              <span className="absolute right-0 top-3 text-mono text-[12px] text-stone-500">
                {String(i + 1).padStart(2, "0")}
              </span>
              <Counter
                value={s.num}
                duration={2.2}
                className="font-display font-black tabular-nums text-[clamp(3.5rem,7vw,7rem)] leading-[0.95] text-bone-50"
              />
              <p className="text-mono text-sm text-bone-50/80 mt-3">{s.label}</p>
              <p className="text-mono text-[12px] text-stone-500 mt-1">{s.footnote}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
