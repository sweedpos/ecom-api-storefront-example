import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * Two parallax-driven editorial lines plus a thesis paragraph.
 * Reads on `prefers-reduced-motion: reduce` (static lines).
 */
export function Manifesto() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const x1 = useTransform(scrollYProgress, [0, 1], ["0%", "-12%"]);
  const x2 = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  return (
    <section
      ref={ref}
      className="relative bg-ink-950 text-bone-50 py-32 md:py-48 overflow-hidden border-b border-ink-700"
    >
      <motion.p
        style={reduce ? undefined : { x: x1 }}
        className="font-display font-black italic uppercase tracking-[-0.04em] text-[clamp(4rem,16vw,18rem)] leading-[0.85] text-bone-50 whitespace-nowrap"
      >
        Resist the urge
      </motion.p>
      <motion.p
        style={reduce ? undefined : { x: x2 }}
        className="font-display font-black italic uppercase tracking-[-0.04em] text-[clamp(4rem,16vw,18rem)] leading-[0.85] text-acid whitespace-nowrap"
      >
        to compound.
      </motion.p>

      <div className="container-max mt-16 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-2 md:col-start-2 text-mono text-sm text-acid">
          ▼ THESIS
        </div>
        <p className="md:col-span-7 text-xl md:text-2xl leading-relaxed text-bone-50/85 max-w-[44ch]">
          We could double the menu. Two rooms next door have been sitting empty
          since 2024. We're not taking them. The point of small-batch isn't the
          size — it's the relationship to the plant. Show up. Do the same things.
          Resist the urge to compound.
        </p>
      </div>
    </section>
  );
}
