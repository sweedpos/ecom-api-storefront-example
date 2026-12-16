import { Link } from "react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCategories } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { Skeleton } from "@restrained/components/ui/Skeleton";
import { RevealOnScroll } from "@core/motion/RevealOnScroll";
import { useDragScroll } from "@core/lib/useDragScroll";
import { useScrollEdges } from "@core/lib/useScrollEdges";
import { FadeEdge } from "@core/lib/FadeEdge";
import { poolImage } from "@core/lib/promoImages";
import { cn } from "@core/lib/cn";

export function CategoriesBlock() {
  const saleType = useScope((s) => s.saleType);
  const { data, isPending } = useCategories(saleType);
  // Show every category, not just four. The block scrolls horizontally
  // so the editorial frame still fits even with a long taxonomy.
  const items = data?.items ?? [];

  const ref = useDragScroll<HTMLDivElement>();
  const { canPrev, canNext, scrollByStride: step } = useScrollEdges(ref, [
    items.length,
    isPending,
  ]);

  return (
    <section className="container-max py-20">
      <div className="flex items-end justify-between gap-6 mb-10">
        <RevealOnScroll>
          <p className="text-sm uppercase tracking-[0.3em] text-stone-500 mb-3">
            Taxonomy
          </p>
          <h2 className="font-display text-4xl md:text-6xl leading-[0.98]">
            By the way it grows
          </h2>
        </RevealOnScroll>
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/demo/light/products"
            className="hidden md:inline text-sm uppercase tracking-[0.2em] text-stone-500 hover:text-emerald-deep underline underline-offset-4 decoration-stone-300 hover:decoration-emerald-deep"
            data-cursor="hover"
          >
            All categories →
          </Link>
          <Arrow disabled={!canPrev} dir="prev" onClick={() => step(-1)} />
          <Arrow disabled={!canNext} dir="next" onClick={() => step(1)} />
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
                    to={`/demo/light/categories/${c.id}`}
                    className="group block relative overflow-hidden aspect-[3/4] bg-bone-100"
                    data-cursor="hover"
                  >
                    <img
                      src={cover}
                      alt={c.name}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                      loading="lazy"
                      draggable={false}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950/65 via-ink-950/15 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5 text-bone-50">
                      <p className="font-display text-2xl">{c.name}</p>
                      {c.children && c.children.length > 0 && (
                        <p className="text-sm uppercase tracking-[0.25em] opacity-80 mt-1">
                          {c.children.length} subcategories
                        </p>
                      )}
                    </div>
                  </Link>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
        <FadeEdge side="left" visible={canPrev} tone="bone" />
        <FadeEdge side="right" visible={canNext} tone="bone" />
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
  const Icon = dir === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === "prev" ? "Previous" : "Next"}
      data-cursor="hover"
      className={cn(
        "h-11 w-11 grid place-items-center rounded-full border border-ink-950/15 transition-colors",
        "hover:bg-ink-950 hover:text-bone-50 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-ink-950",
      )}
    >
      <Icon className="h-4 w-4" strokeWidth={1.4} />
    </button>
  );
}
