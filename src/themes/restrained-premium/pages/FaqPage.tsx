import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import faq from "@content/static/faq.json";
import { RevealOnScroll } from "@core/motion/RevealOnScroll";

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  return (
    <section className="container-max py-20 md:py-28 max-w-4xl">
      <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
        Frequently asked
      </p>
      <h1 className="font-display text-5xl md:text-7xl mt-4 leading-[0.95]">
        Common questions.
      </h1>

      <ul className="mt-16 divide-y divide-ink-950/10 border-t border-ink-950/10">
        {(faq as { q: string; a: string }[]).map((item, i) => {
          const isOpen = openIndex === i;
          return (
            <RevealOnScroll key={i} as="li" delay={i * 0.04}>
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : i)}
                data-cursor="hover"
                aria-expanded={isOpen}
                className="w-full flex items-baseline justify-between gap-6 py-6 text-left"
              >
                <span className="font-display text-2xl pr-8">{item.q}</span>
                <span
                  className="text-2xl text-stone-400 transition-transform duration-300 select-none"
                  style={{ transform: isOpen ? "rotate(45deg)" : "rotate(0)" }}
                >
                  +
                </span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{
                      height: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
                      opacity: { duration: 0.25 },
                    }}
                    className="overflow-hidden"
                  >
                    <p className="pb-6 text-stone-700 leading-relaxed max-w-2xl">
                      {item.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </RevealOnScroll>
          );
        })}
      </ul>
    </section>
  );
}
