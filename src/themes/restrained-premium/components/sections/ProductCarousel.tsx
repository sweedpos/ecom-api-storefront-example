import { useMemo } from "react";
import { Link } from "react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useProducts } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { findRelation, prevalenceName } from "@core/api/models";
import { useDragScroll } from "@core/lib/useDragScroll";
import { useScrollEdges } from "@core/lib/useScrollEdges";
import { FadeEdge } from "@core/lib/FadeEdge";
import {
  RULE_LABELS,
  ruleToQuery,
  type ProductCarouselRule,
} from "@core/lib/carouselRule";
import { ProductCard } from "@restrained/components/catalog/ProductCard";
import { RevealOnScroll } from "@core/motion/RevealOnScroll";
import { cn } from "@core/lib/cn";

/**
 * Editorial product carousel — same rule-based selection as the bold
 * variant but tuned for the restrained palette: bone surface, soft
 * chevrons, gentle fade-in. Drop-in for any home/PDP surface.
 */
export function ProductCarousel({
  rule,
  title,
  pageSize = 8,
  viewAllHref,
  viewAllLabel = "View all",
  excludeProductId,
}: {
  rule: ProductCarouselRule;
  title?: string;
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
  const { canPrev, canNext, scrollByStride: step } = useScrollEdges(ref, [
    items.length,
    isPending,
  ]);

  if (!isPending && items.length === 0) return null;
  const heading = title ?? RULE_LABELS[rule];

  return (
    <section className="container-max py-20">
      <div className="flex items-end justify-between gap-6 mb-10">
        <RevealOnScroll>
          <p className="text-sm uppercase tracking-[0.3em] text-stone-500 mb-3">
            {RULE_LABELS[rule]}
          </p>
          <h2 className="font-display text-4xl md:text-6xl leading-[0.98]">
            {heading}
          </h2>
        </RevealOnScroll>
        <div className="flex items-center gap-3 shrink-0">
          {viewAllHref && (
            <Link
              to={viewAllHref}
              className="hidden md:inline text-sm uppercase tracking-[0.2em] text-stone-500 hover:text-emerald-deep underline underline-offset-4 decoration-stone-300 hover:decoration-emerald-deep"
              data-cursor="hover"
            >
              {viewAllLabel} →
            </Link>
          )}
          <Arrow disabled={!canPrev} dir="prev" onClick={() => step(-1)} />
          <Arrow disabled={!canNext} dir="next" onClick={() => step(1)} />
        </div>
      </div>

      <div className="relative -mr-6 md:mr-0">
      <div
        ref={ref}
        className="overflow-x-auto scroll-smooth snap-x snap-mandatory cursor-grab [&[data-grabbing=true]]:cursor-grabbing select-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {/* On mobile the strip is pulled past the container's right
            padding so the last visible card folds into the viewport
            edge rather than getting clipped 24px before it. Desktop
            keeps the FadeEdge inside the container. */}
        <div className="flex gap-6 pb-2">
          {isPending &&
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="snap-start shrink-0 carousel-card-width aspect-[3/4] bg-bone-100 animate-pulse"
              />
            ))}
          {items.map((p, i) => {
            const brand = findRelation(relations?.brands, p.attributeIds?.brandId);
            const strain = findRelation(relations?.strains, p.attributeIds?.strainId);
            const category = findRelation(relations?.categories, p.attributeIds?.categoryId);
            return (
              <RevealOnScroll
                key={p.id}
                delay={Math.min(i, 4) * 0.04}
                variant="fade-up"
                className="snap-start shrink-0 carousel-card-width"
              >
                <ProductCard
                  product={p}
                  brandName={brand?.name}
                  categoryName={category?.name}
                  strainType={prevalenceName(strain?.prevalence)}
                />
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
