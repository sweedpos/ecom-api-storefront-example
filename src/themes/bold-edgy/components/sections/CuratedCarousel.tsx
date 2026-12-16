import { useMemo } from "react";
import { Link } from "react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useProducts } from "@core/api/queries";
import { ProductCard } from "@bold/components/catalog/ProductCard";
import { Skeleton } from "@bold/components/ui/Skeleton";
import { useScope } from "@core/store/scope";
import type { ApiFilter } from "@core/api/models";
import { filtersToQuery, findRelation, prevalenceName } from "@core/api/models";
import { useDragScroll } from "@core/lib/useDragScroll";
import { useScrollEdges } from "@core/lib/useScrollEdges";
import { FadeEdge } from "@core/lib/FadeEdge";
import { cn } from "@core/lib/cn";

export function CuratedCarousel({
  carouselId,
  title,
  subtitle,
  filters,
}: {
  carouselId: string;
  title: string;
  subtitle?: string;
  filters?: ApiFilter[];
}) {
  const saleType = useScope((s) => s.saleType);
  const productsQuery = useMemo(
    () => ({
      saleType,
      page: 1,
      pageSize: 12,
      sortingOption: "popularityDesc" as const,
      filters: filters ? filtersToQuery(filters) : { carousel: [carouselId] },
    }),
    [saleType, carouselId, filters],
  );
  const { data, isPending } = useProducts(productsQuery);
  const items = data?.items ?? [];
  const relations = data?.relations;

  const scrollerRef = useDragScroll<HTMLDivElement>();
  const { canPrev, canNext, scrollByStride: scrollBy } = useScrollEdges(
    scrollerRef,
    [items.length, isPending],
  );

  return (
    <section className="container-max">
      <div className="flex items-end justify-between gap-6 mb-10">
        <div>
          <h2 className="font-display font-black uppercase italic tracking-[-0.02em] text-4xl md:text-5xl leading-[1.05]">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-3 max-w-md text-bone-50/75 text-base">
              {subtitle}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to={`/demo/bold/carousels/${carouselId}`}
            className="text-mono text-sm text-bone-50 hover:text-acid transition-colors hidden md:inline-flex items-center gap-3"
            data-cursor="hover"
          >
            <span className="uppercase tracking-[0.2em]">View all</span>
            <span aria-hidden className="h-px w-12 bg-acid" />
          </Link>
          <Arrow disabled={!canPrev} dir="prev" onClick={() => scrollBy(-1)} />
          <Arrow disabled={!canNext} dir="next" onClick={() => scrollBy(1)} />
        </div>
      </div>

      <div className="relative -mr-6 md:mr-0">
        <div
          ref={scrollerRef}
          className="overflow-x-auto scroll-smooth snap-x snap-mandatory cursor-grab [&[data-grabbing=true]]:cursor-grabbing [&[data-grabbing=true]]:scroll-auto select-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          <div className="flex gap-6 pb-2">
            {isPending &&
              Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="snap-start shrink-0 carousel-card-width"
                >
                  <Skeleton className="aspect-square" />
                  <Skeleton className="h-4 w-1/2 mt-4" />
                  <Skeleton className="h-6 w-3/4 mt-2" />
                </div>
              ))}
            {!isPending &&
              items.map((p) => {
                const brandName = findRelation(
                  relations?.brands,
                  p.attributeIds?.brandId,
                )?.name;
                const strain = findRelation(
                  relations?.strains,
                  p.attributeIds?.strainId,
                );
                return (
                  <div
                    key={p.id}
                    className="snap-start shrink-0 carousel-card-width flex"
                  >
                    <ProductCard
                      product={p}
                      brandName={brandName}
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
        "h-11 w-11 grid place-items-center border border-ink-700 text-bone-50 transition-[border-color,color,opacity] duration-300",
        "hover:border-acid hover:text-acid disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:border-ink-700 disabled:hover:text-bone-50",
      )}
    >
      <Icon className="h-4 w-4" strokeWidth={1.6} />
    </button>
  );
}

