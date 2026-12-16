import { useMemo } from "react";
import { Link } from "react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useProducts } from "@core/api/queries";
import { ProductCard } from "@restrained/components/catalog/ProductCard";
import { Skeleton } from "@restrained/components/ui/Skeleton";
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
          <h2 className="font-display text-4xl md:text-5xl leading-[1.05]">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-3 max-w-md text-stone-600">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to={`/demo/light/carousels/${carouselId}`}
            className="text-sm uppercase tracking-[0.2em] text-stone-500 hover:text-emerald-deep underline underline-offset-4 decoration-stone-300 hover:decoration-emerald-deep hidden md:inline"
            data-cursor="hover"
          >
            View all →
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
                    className="snap-start shrink-0 carousel-card-width"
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
        "h-11 w-11 grid place-items-center rounded-full border border-ink-950/15 transition-[border-color,background-color,color,opacity] duration-300",
        "hover:bg-ink-950 hover:text-bone-50 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-ink-950",
      )}
    >
      <Icon className="h-4 w-4" strokeWidth={1.4} />
    </button>
  );
}
