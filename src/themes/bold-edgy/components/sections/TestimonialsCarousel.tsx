import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const quotes = [
  {
    body:
      "The difference between Sweed and most of what's on the shelf in this state is the cure. You can taste a six-week cure. You really can.",
    author: "Linnea Park",
    role: "Budtender · NE Portland",
  },
  {
    body:
      "I bought the Bright Hour as a curiosity and ended up with a standing order. The terpene profile is published; that alone tells you who's behind it.",
    author: "Marc D.",
    role: "Customer since 2022",
  },
  {
    body:
      "Soft, warm, owner-operated, and it shows in the product. The kind of label you root for.",
    author: "PNW Cannabis Review",
    role: "Issue 41",
  },
];

export function TestimonialsCarousel() {
  const [i, setI] = useState(0);
  const cur = quotes[i];

  return (
    <section className="bg-ink-950 text-bone-50 py-24">
      <div className="container-max max-w-4xl text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-bone-50/60">
          What people say
        </p>

        <AnimatePresence mode="wait">
          <motion.figure
            key={i}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8"
          >
            <blockquote className="font-display italic text-3xl md:text-5xl leading-[1.15]">
              “{cur.body}”
            </blockquote>
            <figcaption className="mt-10 text-sm uppercase tracking-[0.3em] text-bone-50/70">
              {cur.author} · {cur.role}
            </figcaption>
          </motion.figure>
        </AnimatePresence>

        <div className="mt-12 flex items-center justify-center gap-3">
          {quotes.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setI(idx)}
              aria-label={`Quote ${idx + 1}`}
              className={
                "h-1.5 rounded-full transition-all duration-500 " +
                (idx === i
                  ? "w-10 bg-bone-50"
                  : "w-3 bg-bone-50/30 hover:bg-bone-50/60")
              }
              data-cursor="hover"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
