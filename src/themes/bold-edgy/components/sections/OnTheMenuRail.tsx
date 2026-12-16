import { Link } from "react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useProducts } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { findRelation, prevalenceName } from "@core/api/models";
import { useDragScroll } from "@core/lib/useDragScroll";
import { useScrollEdges } from "@core/lib/useScrollEdges";
import { FadeEdge } from "@core/lib/FadeEdge";
import { ProductCard } from "@bold/components/catalog/ProductCard";
import { cn } from "@core/lib/cn";

/**
 * "On the menu now" rail on the bold home — popularity-sorted top-8
 * picks with drag scroll, edge fades, and prev/next arrows. Mirrors
 * the embeddable `ProductCarousel` shape but stays bespoke because
 * it owns the home block's typography and "DROP / 04" framing.
 */
export function OnTheMenuRail() {
  const saleType = useScope((s) => s.saleType);
  const { data, isPending } = useProducts({
    saleType,
    page: 1,
    pageSize: 8,
    sortingOption: "popularityDesc",
    filters: {},
  });
  const items = data?.items ?? [];
  const relations = data?.relations;
  const ref = useDragScroll<HTMLDivElement>();
  const { canPrev, canNext, scrollByStride } = useScrollEdges(ref, [
    items.length,
    isPending,
  ]);

  return (
    <section className="bg-ink-950 py-24 md:py-32 border-b border-ink-700">
      <div className="container-max">
        <div className="flex items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-mono text-sm text-acid mb-3">▶ DROP / 04 — BRIGHT HOUR</p>
            <h2 className="font-display font-black uppercase italic tracking-[-0.02em] text-5xl md:text-7xl lg:text-8xl text-bone-50 leading-[0.9]">
              On the<br />
              <span className="text-scarlet">menu</span> now
            </h2>
          </div>
          <div className="hidden md:flex items-center gap-3">
            {/* View-all sits first so the scroll arrows don't slide
                across it on hover (kinetic-spaced widens the link).
                Matches the restrained carousel header order. */}
            <Link
              to="/demo/bold/products"
              className="mr-3 inline-flex items-center gap-3 text-mono text-sm text-bone-50 hover:text-acid transition-colors group"
              data-cursor="hover"
            >
              <span className="kinetic-spaced">VIEW ALL</span>
              <span aria-hidden className="h-px w-12 bg-acid transition-all duration-500 group-hover:w-20" />
            </Link>
            <Arrow disabled={!canPrev} direction="prev" onClick={() => scrollByStride(-1)} />
            <Arrow disabled={!canNext} direction="next" onClick={() => scrollByStride(1)} />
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
                  <div key={i} className="snap-start shrink-0 carousel-card-width">
                    <div className="h-[420px] bg-ink-900 border border-ink-700 animate-pulse" />
                  </div>
                ))}
              {items.map((p) => {
                const brand = findRelation(relations?.brands, p.attributeIds?.brandId);
                const strain = findRelation(relations?.strains, p.attributeIds?.strainId);
                return (
                  <div
                    key={p.id}
                    className="snap-start shrink-0 carousel-card-width flex"
                  >
                    <ProductCard
                      product={p}
                      brandName={brand?.name}
                      strainType={prevalenceName(strain?.prevalence)}
                    />
                  </div>
                );
              })}
            </div>
          </div>
          <FadeEdge side="left" visible={canPrev} tone="ink" />
          <FadeEdge side="right" visible={canNext} tone="ink" />
        </div>

        {/* Mobile fallback arrows below the rail */}
        <div className="md:hidden flex items-center justify-end gap-3 mt-6">
          <Arrow disabled={!canPrev} direction="prev" onClick={() => scrollByStride(-1)} />
          <Arrow disabled={!canNext} direction="next" onClick={() => scrollByStride(1)} />
        </div>
      </div>
    </section>
  );
}

function Arrow({
  direction,
  disabled,
  onClick,
}: {
  direction: "prev" | "next";
  disabled: boolean;
  onClick: () => void;
}) {
  const Icon = direction === "prev" ? ArrowLeft : ArrowRight;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === "prev" ? "Previous" : "Next"}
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
