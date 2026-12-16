import { useEffect, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { usePromotions } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { promoImage } from "@core/lib/promoImages";

const ROTATE_MS = 5400;

/** Crossfade between active promotions in the hero banner. */
export function PromoSpotlight() {
  const saleType = useScope((s) => s.saleType);
  const { data, isPending } = usePromotions(saleType, 1, 4);
  const items = data?.items ?? [];
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (active >= items.length) setActive(0);
  }, [items.length, active]);

  useEffect(() => {
    if (paused || items.length <= 1) return;
    const t = setInterval(
      () => setActive((a) => (a + 1) % items.length),
      ROTATE_MS,
    );
    return () => clearInterval(t);
  }, [items.length, paused]);

  if (isPending) {
    return (
      <div className="relative aspect-[16/6] md:aspect-[21/7] bg-ink-900 border-y border-ink-700 animate-pulse" />
    );
  }
  if (items.length === 0) return null;

  const cur = items[active] ?? items[0];

  return (
    <section
      className="relative bg-ink-950 border-y border-ink-700 overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative aspect-[16/6] md:aspect-[21/7]">
        <AnimatePresence mode="wait">
          <motion.div
            key={cur.id}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Link
              to={`/demo/bold/promotions/${cur.id}`}
              data-cursor="hover"
              className="group block w-full h-full text-bone-50"
            >
              <img
                src={promoImage(active, { w: 2400, h: 900 })}
                alt={cur.name}
                loading="eager"
                className="absolute inset-0 w-full h-full object-cover [filter:saturate(1.1)_contrast(1.05)] transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
              />
              {/* Acid glow + gradient layers */}
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/50 to-ink-950/40" />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 mix-blend-overlay opacity-50"
                style={{
                  background:
                    "radial-gradient(ellipse at 70% 30%, rgba(168,255,54,0.35), transparent 55%)",
                }}
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-[0.08]"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(0deg, transparent 0 3px, rgba(255,255,255,0.5) 3px 4px)",
                }}
              />

              <div className="absolute inset-0 container-max flex flex-col justify-end pb-12 md:pb-16">
                <p className="text-mono text-sm text-acid mb-3">
                  ▶ DROP {String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                  {cur.schedule ? ` — ${cur.schedule.toUpperCase()}` : ""}
                </p>
                <p className="font-display font-black uppercase italic tracking-[-0.03em] text-5xl md:text-7xl lg:text-8xl leading-[0.88] max-w-[18ch]">
                  {cur.name}
                </p>
                {cur.description && (
                  <p className="mt-4 max-w-xl text-bone-50/85 leading-relaxed text-base md:text-lg line-clamp-2">
                    {cur.description}
                  </p>
                )}
                <div className="mt-8 inline-flex items-center gap-3 text-mono text-sm">
                  <span className="kinetic-spaced text-bone-50 group-hover:text-acid transition-colors">
                    SHOP THE OFFER
                  </span>
                  <span
                    aria-hidden
                    className="h-px w-12 bg-acid transition-all duration-500 group-hover:w-20"
                  />
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45 text-acid"
                    strokeWidth={1.6}
                  />
                </div>
              </div>
            </Link>
          </motion.div>
        </AnimatePresence>

        {/* Indicator bars */}
        {items.length > 1 && (
          <div className="absolute bottom-5 right-6 md:right-10 flex gap-2 z-10">
            {items.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show offer ${i + 1}`}
                data-cursor="hover"
                className={
                  "h-[2px] transition-all duration-500 " +
                  (i === active
                    ? "w-12 bg-acid"
                    : "w-3 bg-bone-50/40 hover:bg-bone-50/70")
                }
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
