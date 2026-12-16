import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router";
import { useCategories, usePromotions } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { Skeleton } from "@bold/components/ui/Skeleton";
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
  const featured = categories.slice(0, 6);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="absolute inset-x-0 top-full z-40 bg-bone-50 border-y border-ink-700 shadow-soft"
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
                {isPending && (
                  <>
                    <Skeleton className="h-7 w-40" />
                    <Skeleton className="h-7 w-52" />
                    <Skeleton className="h-7 w-44" />
                  </>
                )}
                {featured.map((c) => (
                  <li key={c.id}>
                    <Link
                      to={`/demo/bold/categories/${c.id}`}
                      className="block hover:text-emerald-deep transition-colors duration-300"
                      onClick={onClose}
                      data-cursor="hover"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-3">
              <p className="text-sm uppercase tracking-[0.3em] text-stone-500 mb-6">
                Quick links
              </p>
              <ul className="space-y-3 text-stone-600">
                <li>
                  <Link to="/demo/bold/products" onClick={onClose} className="hover:text-ink-950">
                    All products
                  </Link>
                </li>
                <li>
                  <Link to="/demo/bold/promotions" onClick={onClose} className="hover:text-ink-950">
                    Active offers
                  </Link>
                </li>
                <li>
                  <Link to="/demo/bold/about" onClick={onClose} className="hover:text-ink-950">
                    Our story
                  </Link>
                </li>
                <li>
                  <Link to="/demo/bold/blog" onClick={onClose} className="hover:text-ink-950">
                    Journal
                  </Link>
                </li>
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

  if (items.length === 0) return null;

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
              to={`/demo/bold/promotions/${cur.id}`}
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
            className="h-10 w-10 grid place-items-center rounded-full border border-ink-700 hover:bg-ink-950 hover:text-bone-50 transition-colors disabled:opacity-30"
            data-cursor="hover"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.4} />
          </button>
          <button
            type="button"
            aria-label="Next offer"
            onClick={() => setActive((a) => (a + 1) % items.length)}
            disabled={items.length <= 1}
            className="h-10 w-10 grid place-items-center rounded-full border border-ink-700 hover:bg-ink-950 hover:text-bone-50 transition-colors disabled:opacity-30"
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
          to="/demo/bold/promotions"
          onClick={onClose}
          className="text-base text-stone-500 hover:text-ink-950 shrink-0 underline underline-offset-4 decoration-stone-300 hover:decoration-emerald-deep"
        >
          View all offers →
        </Link>
      </div>
    </div>
  );
}
