import { Link } from "react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCategories } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { Skeleton } from "@bold/components/ui/Skeleton";
import { RevealOnScroll } from "@core/motion/RevealOnScroll";
import { useDragScroll } from "@core/lib/useDragScroll";
import { useScrollEdges } from "@core/lib/useScrollEdges";
import { FadeEdge } from "@core/lib/FadeEdge";
import { poolImage } from "@core/lib/promoImages";
import { cn } from "@core/lib/cn";

export function CategoriesBlock() {
  const saleType = useScope((s) => s.saleType);
  const { data, isPending } = useCategories(saleType);
  // Show every category, not just the first four.
  const items = data?.items ?? [];

  const ref = useDragScroll<HTMLDivElement>();
  const { canPrev, canNext, scrollByStride } = useScrollEdges(ref, [
    items.length,
    isPending,
  ]);

  return (
    <section className="bg-ink-950 py-20 md:py-28 border-b border-ink-700">
      <div className="container-max">
        <div className="flex items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-mono text-sm text-acid mb-3">▶ TAXONOMY</p>
            <h2 className="font-display font-black uppercase italic tracking-[-0.02em] text-4xl md:text-6xl text-bone-50 leading-[0.92]">
              By the way it grows
            </h2>
          </div>
          <div className="hidden md:flex items-center gap-3">
            {/* View-all leads, scroll arrows trail — same header order
                as the restrained theme, so the expanding underline
                doesn't push the arrows around. */}
            <Link
              to="/demo/bold/products"
              data-cursor="hover"
              className="mr-3 inline-flex items-center gap-3 text-mono text-sm text-bone-50 hover:text-acid transition-colors group"
            >
              <span className="kinetic-spaced">ALL CATEGORIES</span>
              <span aria-hidden className="h-px w-12 bg-acid transition-all duration-500 group-hover:w-20" />
            </Link>
            <Arrow disabled={!canPrev} dir="prev" onClick={() => scrollByStride(-1)} />
            <Arrow disabled={!canNext} dir="next" onClick={() => scrollByStride(1)} />
          </div>
        </div>

        <div className="relative -mr-6 md:mr-0">
          <div
            ref={ref}
            className="overflow-x-auto scroll-smooth snap-x snap-mandatory cursor-grab [&[data-grabbing=true]]:cursor-grabbing select-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            <div className="flex gap-6 pb-2">
              {isPending &&
                Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="snap-start shrink-0 carousel-card-width"
                  >
                    <Skeleton className="aspect-[3/4]" />
                  </div>
                ))}
              {items.map((c, i) => {
                const cover = poolImage(`category-${c.id}`, { w: 800, h: 1100 });
                return (
                  <RevealOnScroll
                    key={c.id}
                    delay={Math.min(i, 4) * 0.04}
                    variant="fade-up"
                    className="snap-start shrink-0 carousel-card-width"
                  >
                    <Link
                      to={`/demo/bold/categories/${c.id}`}
                      className="group block relative overflow-hidden aspect-[3/4] bg-ink-900 border border-ink-700 hover:border-acid transition-colors"
                      data-cursor="hover"
                    >
                      <img
                        src={cover}
                        alt={c.name}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
                        loading="lazy"
                        draggable={false}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/30 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-5 text-bone-50">
                        <p className="text-mono text-[12px] text-acid mb-2">
                          {String(i + 1).padStart(2, "0")}
                        </p>
                        <p className="font-display font-black uppercase italic tracking-[-0.02em] text-2xl">
                          {c.name}
                        </p>
                        {c.children && c.children.length > 0 && (
                          <p className="text-mono text-[12px] uppercase tracking-[0.25em] text-bone-50/70 mt-1">
                            +{c.children.length} SUB
                          </p>
                        )}
                      </div>
                    </Link>
                  </RevealOnScroll>
                );
              })}
            </div>
          </div>
          <FadeEdge side="left" visible={canPrev} tone="ink" />
          <FadeEdge side="right" visible={canNext} tone="ink" />
        </div>

        {/* Mobile arrow row */}
        <div className="md:hidden flex items-center justify-end gap-3 mt-6">
          <Arrow disabled={!canPrev} dir="prev" onClick={() => scrollByStride(-1)} />
          <Arrow disabled={!canNext} dir="next" onClick={() => scrollByStride(1)} />
        </div>
      </div>
    </section>
  );
}

function Arrow({
  dir,
  disabled,
  onClick,
}: {
  dir: "prev" | "next";
  disabled: boolean;
  onClick: () => void;
}) {
  const Icon = dir === "prev" ? ArrowLeft : ArrowRight;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === "prev" ? "Previous" : "Next"}
      data-cursor="hover"
      className={cn(
        "h-11 w-11 grid place-items-center border border-ink-700 text-bone-50 transition-colors duration-300",
        "hover:border-acid hover:text-acid disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:border-ink-700 disabled:hover:text-bone-50",
      )}
    >
      <Icon className="h-4 w-4" strokeWidth={1.6} />
    </button>
  );
}
