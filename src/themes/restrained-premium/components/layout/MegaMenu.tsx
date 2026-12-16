import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router";
import { useCategories, usePromotions } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { Skeleton } from "@restrained/components/ui/Skeleton";
import { promoImage } from "@core/lib/promoImages";
import { cn } from "@core/lib/cn";

export function MegaMenu({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const saleType = useScope((s) => s.saleType);
  const { data, isPending } = useCategories(saleType);
  const categories = data?.items ?? [];
  // Split the taxonomy across two columns. Keeping the same line-height
  // and weight as the rest of the panel so the two halves read as one
  // continuous index rather than a primary + secondary list.
  const half = Math.ceil(categories.length / 2);
  const colA = categories.slice(0, half);
  const colB = categories.slice(half);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="absolute inset-x-0 top-full z-40 bg-bone-50 border-y border-ink-950/10 shadow-soft"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          onMouseLeave={onClose}
        >
          <div className="container-max grid grid-cols-12 gap-12 py-12">
            <div className="col-span-3">
              <p className="text-sm uppercase tracking-[0.3em] text-stone-500 mb-6">
                Browse
              </p>
              <ul className="space-y-3 text-2xl font-display">
                {/* Catch-all entry — promoted above the category list so
                    users have an obvious escape hatch into the whole
                    catalog when nothing in Browse fits the intent. */}
                <li>
                  <Link
                    to="/demo/light/products"
                    className="group inline-flex items-baseline gap-2 italic text-emerald-deep transition-colors duration-300 hover:text-ink-950"
                    onClick={onClose}
                    data-cursor="hover"
                  >
                    <span className="relative">
                      All products
                      <span
                        aria-hidden
                        className="absolute -bottom-1 left-0 h-[2px] w-0 bg-ink-950 transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-full"
                      />
                    </span>
                    <span
                      aria-hidden
                      className="text-base opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-[opacity,transform] duration-300"
                    >
                      →
                    </span>
                  </Link>
                </li>
                {isPending && (
                  <>
                    <Skeleton className="h-7 w-40" />
                    <Skeleton className="h-7 w-52" />
                    <Skeleton className="h-7 w-44" />
                  </>
                )}
                {colA.map((c) => (
                  <CategoryLink key={c.id} to={`/demo/light/categories/${c.id}`} label={c.name} onClose={onClose} />
                ))}
              </ul>
            </div>
            <div className="col-span-3">
              {/* No eyebrow on the second column — the list reads as a
                  continuation of "Browse". An invisible placeholder
                  preserves the vertical baseline so the two columns'
                  link rows still line up. */}
              <p
                aria-hidden
                className="text-sm uppercase tracking-[0.3em] mb-6 invisible select-none"
              >
                &nbsp;
              </p>
              <ul className="space-y-3 text-2xl font-display">
                {isPending && (
                  <>
                    <Skeleton className="h-7 w-40" />
                    <Skeleton className="h-7 w-52" />
                    <Skeleton className="h-7 w-44" />
                  </>
                )}
                {colB.map((c) => (
                  <CategoryLink key={c.id} to={`/demo/light/categories/${c.id}`} label={c.name} onClose={onClose} />
                ))}
              </ul>
            </div>
            <div className="col-span-6">
              <FeaturedOffers onClose={onClose} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CategoryLink({
  to,
  label,
  onClose,
}: {
  to: string;
  label: string;
  onClose: () => void;
}) {
  return (
    <li>
      <Link
        to={to}
        className="group inline-flex items-baseline gap-2 transition-colors duration-300 hover:text-emerald-deep"
        onClick={onClose}
        data-cursor="hover"
      >
        <span className="relative">
          {label}
          <span
            aria-hidden
            className="absolute -bottom-1 left-0 h-[2px] w-0 bg-emerald-deep transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-full"
          />
        </span>
        <span
          aria-hidden
          className="text-base opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-[opacity,transform] duration-300 text-emerald-deep"
        >
          →
        </span>
      </Link>
    </li>
  );
}

function FeaturedOffers({ onClose }: { onClose: () => void }) {
  const saleType = useScope((s) => s.saleType);
  const { data, isPending } = usePromotions(saleType, 1, 4);
  const items = data?.items ?? [];
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  // Snap active back into range whenever the offer list shrinks (e.g.
  // saleType toggle changes which promos come back).
  useEffect(() => {
    if (active >= items.length) setActive(0);
  }, [items.length, active]);

  useEffect(() => {
    if (paused || items.length <= 1) return;
    const t = setInterval(() => {
      setActive((a) => (a + 1) % items.length);
    }, 4800);
    return () => clearInterval(t);
  }, [items.length, paused]);

  if (isPending) {
    return (
      <div className="space-y-3">
        <Skeleton className="aspect-[16/9]" />
        <div className="flex gap-2">
          <Skeleton className="h-1 w-16" />
          <Skeleton className="h-1 w-3" />
          <Skeleton className="h-1 w-3" />
        </div>
      </div>
    );
  }

  if (items.length === 0) return <FeaturedFallback onClose={onClose} />;

  const cur = items[active] ?? items[0];

  return (
    <div
      className="space-y-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-bone-100">
        <AnimatePresence mode="wait">
          <motion.div
            key={cur.id}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            <Link
              to={`/demo/light/promotions/${cur.id}`}
              onClick={onClose}
              className="group block w-full h-full text-bone-50"
              data-cursor="hover"
            >
              <img
                src={promoImage(active, { w: 1400, h: 800 })}
                alt={cur.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/75 via-ink-950/15 to-transparent" />
              <div className="absolute inset-0 p-6 md:p-8 flex flex-col justify-between">
                <p className="text-sm uppercase tracking-[0.3em] opacity-80">
                  {cur.schedule ? `${cur.schedule} · Offer` : "Offer"}
                </p>
                <div className="flex items-end justify-between gap-6">
                  <div>
                    <p className="font-display text-3xl md:text-4xl leading-[1.05] max-w-[20ch]">
                      {cur.name}
                    </p>
                    {cur.description && (
                      <p className="mt-2 text-sm opacity-85 line-clamp-1 max-w-md">
                        {cur.description}
                      </p>
                    )}
                  </div>
                  <span className="h-12 w-12 grid place-items-center rounded-full bg-bone-50 text-ink-950 transition-transform duration-500 group-hover:scale-110 shrink-0">
                    <ArrowUpRight className="h-5 w-5" strokeWidth={1.4} />
                  </span>
                </div>
              </div>
            </Link>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Previous offer"
            onClick={() =>
              setActive((a) => (a - 1 + items.length) % items.length)
            }
            disabled={items.length <= 1}
            className="h-10 w-10 grid place-items-center rounded-full border border-ink-950/15 hover:bg-ink-950 hover:text-bone-50 transition-colors disabled:opacity-30"
            data-cursor="hover"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.4} />
          </button>
          <button
            type="button"
            aria-label="Next offer"
            onClick={() => setActive((a) => (a + 1) % items.length)}
            disabled={items.length <= 1}
            className="h-10 w-10 grid place-items-center rounded-full border border-ink-950/15 hover:bg-ink-950 hover:text-bone-50 transition-colors disabled:opacity-30"
            data-cursor="hover"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.4} />
          </button>
          <div className="flex items-center gap-2 ml-2">
            {items.map((p, i) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show offer ${i + 1}`}
                className={cn(
                  "h-2 transition-all duration-500 rounded-full",
                  i === active
                    ? "w-10 bg-ink-950"
                    : "w-2 bg-ink-950/20 hover:bg-ink-950/40",
                )}
                data-cursor="hover"
              />
            ))}
          </div>
        </div>
        <Link
          to="/demo/light/promotions"
          onClick={onClose}
          className="text-base text-stone-500 hover:text-ink-950 shrink-0 underline underline-offset-4 decoration-stone-300 hover:decoration-emerald-deep"
        >
          View all offers →
        </Link>
      </div>
    </div>
  );
}

/**
 * Keep the right column populated with a catalog link when no promotions are available.
 */
function FeaturedFallback({ onClose }: { onClose: () => void }) {
  return (
    <Link
      to="/demo/light/products"
      onClick={onClose}
      data-cursor="hover"
      className="group relative block aspect-[16/9] overflow-hidden rounded-2xl bg-emerald-deep text-bone-50"
    >
      <img
        src={promoImage(0, { w: 1400, h: 800 })}
        alt=""
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-50 group-hover:scale-[1.04] transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-emerald-deep via-emerald-deep/30 to-transparent" />
      <div className="relative h-full p-6 md:p-8 flex flex-col justify-between">
        <p className="text-sm uppercase tracking-[0.3em] opacity-80">
          The shop
        </p>
        <div className="flex items-end justify-between gap-6">
          <p className="font-display text-3xl md:text-4xl leading-[1.05] italic max-w-[14ch]">
            Browse the whole menu
          </p>
          <span className="h-12 w-12 grid place-items-center rounded-full bg-bone-50 text-emerald-deep transition-transform duration-500 group-hover:rotate-45 shrink-0">
            <ArrowUpRight className="h-5 w-5" strokeWidth={1.4} />
          </span>
        </div>
      </div>
    </Link>
  );
}
