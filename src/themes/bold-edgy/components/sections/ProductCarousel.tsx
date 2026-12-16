import { useMemo } from "react";
import { Link } from "react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useProducts } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { findRelation, prevalenceName } from "@core/api/models";
import { useDragScroll } from "@core/lib/useDragScroll";
import { useScrollEdges } from "@core/lib/useScrollEdges";
import {
  RULE_LABELS,
  ruleToQuery,
  type ProductCarouselRule,
} from "@core/lib/carouselRule";
import { FadeEdge } from "@core/lib/FadeEdge";
import { ProductCard } from "@bold/components/catalog/ProductCard";
import { cn } from "@core/lib/cn";

/**
 * Embeddable rule-based product carousel — drop-in for any home/PDP
 * surface. The `rule` prop maps to a `useProducts` query (best sellers,
 * new arrivals, on sale, etc.) so consumers don't have to wire the
 * fetch themselves. Supports drag-to-scroll, snap, and keyboard arrows.
 */
export function ProductCarousel({
  rule,
  title,
  eyebrow,
  pageSize = 8,
  viewAllHref,
  viewAllLabel = "VIEW ALL",
  excludeProductId,
}: {
  rule: ProductCarouselRule;
  title?: string;
  eyebrow?: string;
  pageSize?: number;
  viewAllHref?: string;
  viewAllLabel?: string;
  excludeProductId?: string;
}) {
  const saleType = useScope((s) => s.saleType);
  const query = useMemo(
    () => ruleToQuery(rule, saleType, pageSize),
    [rule, saleType, pageSize],
  );
  const { data, isPending } = useProducts(query);
  const items = useMemo(() => {
    let list = data?.items ?? [];
    if (rule === "onSale") {
      list = list.filter((p) =>
        p.variants?.some((v) => (v.promotionIds?.length ?? 0) > 0),
      );
    }
    if (excludeProductId) list = list.filter((p) => p.id !== excludeProductId);
    return list.slice(0, pageSize);
  }, [data, rule, pageSize, excludeProductId]);
  const relations = data?.relations;

  const ref = useDragScroll<HTMLDivElement>();
  const { canPrev, canNext, scrollByStride } = useScrollEdges(ref, [
    items.length,
    isPending,
  ]);

  if (!isPending && items.length === 0) return null;

  const heading = title ?? RULE_LABELS[rule];
  const ribbon = eyebrow ?? `▶ ${RULE_LABELS[rule].toUpperCase()}`;

  return (
    <section className="bg-ink-950 py-20 md:py-28 border-b border-ink-700">
      <div className="container-max">
        <div className="flex items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-mono text-sm text-acid mb-3">{ribbon}</p>
            <h2 className="font-display font-black uppercase italic tracking-[-0.02em] text-4xl md:text-6xl text-bone-50 leading-[0.92]">
              {heading}
            </h2>
          </div>
          <div className="hidden md:flex items-center gap-3">
            {/* View-all leads so the underline + kinetic-spaced
                expansion has room to grow on hover without nudging
                the scroll arrows. Matches the restrained order. */}
            {viewAllHref && (
              <Link
                to={viewAllHref}
                data-cursor="hover"
                className="mr-3 inline-flex items-center gap-3 text-mono text-sm text-bone-50 hover:text-acid transition-colors group"
              >
                <span className="kinetic-spaced">{viewAllLabel}</span>
                <span aria-hidden className="h-px w-12 bg-acid transition-all duration-500 group-hover:w-20" />
              </Link>
            )}
            <Arrow disabled={!canPrev} dir="prev" onClick={() => scrollByStride(-1)} />
            <Arrow disabled={!canNext} dir="next" onClick={() => scrollByStride(1)} />
          </div>
        </div>

        <div className="relative -mr-6 md:mr-0">
        <div
          ref={ref}
          className="overflow-x-auto scroll-smooth snap-x snap-mandatory cursor-grab [&[data-grabbing=true]]:cursor-grabbing select-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {/* Mobile bleed past container padding so the next card edges
              into the viewport rather than being clipped 24px short. */}
          <div className="flex gap-6 pb-2">
            {isPending &&
              Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="snap-start shrink-0 carousel-card-width"
                >
                  <div className="skeleton-outline aspect-[3/4]" />
                </div>
              ))}
            {items.map((p) => {
              const brand = findRelation(
                relations?.brands,
                p.attributeIds?.brandId,
              );
              const strain = findRelation(
                relations?.strains,
                p.attributeIds?.strainId,
              );
              const category = findRelation(
                relations?.categories,
                p.attributeIds?.categoryId,
              );
              return (
                <div
                  key={p.id}
                  className="snap-start shrink-0 carousel-card-width flex"
                >
                  <ProductCard
                    product={p}
                    brandName={brand?.name}
                    categoryName={category?.name}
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
