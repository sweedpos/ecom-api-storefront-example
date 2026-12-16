import { useMemo } from "react";
import { useParams } from "react-router";
import { useCarousel, useProducts } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { Skeleton } from "@restrained/components/ui/Skeleton";
import { ProductGrid } from "@restrained/components/catalog/ProductGrid";
import { filtersToQuery } from "@core/api/models";

const PAGE_SIZE = 12;

export default function CarouselPage() {
  const { carouselId = "" } = useParams();
  const saleType = useScope((s) => s.saleType);
  const { data, isPending } = useCarousel(carouselId, saleType);
  const c = data?.carousel;

  const productsQuery = useMemo(
    () => ({
      saleType,
      page: 1,
      pageSize: PAGE_SIZE,
      sortingOption: "popularityDesc" as const,
      filters: c?.filters
        ? filtersToQuery(c.filters)
        : { carousel: [carouselId] },
    }),
    [saleType, carouselId, c?.filters],
  );
  const { data: pData, isPending: pPending, error } = useProducts(productsQuery);
  const items = pData?.items ?? [];

  return (
    <article className="container-max py-20">
      <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
        Curated
      </p>
      {isPending ? (
        <Skeleton className="h-16 w-96 mt-3" />
      ) : (
        <h1 className="font-display text-5xl md:text-6xl mt-3">
          {c?.name ?? "—"}
        </h1>
      )}
      {c?.description && (
        <p className="mt-6 max-w-xl text-stone-600">{c.description}</p>
      )}
      {c?.totalItems !== undefined && (
        <p className="mt-2 text-sm uppercase tracking-[0.3em] text-stone-500">
          {c.totalItems} item{c.totalItems === 1 ? "" : "s"}
        </p>
      )}

      <div className="mt-16">
        <ProductGrid
          items={items}
          relations={pData?.relations}
          isPending={pPending}
          error={error}
          pageSize={PAGE_SIZE}
        />
      </div>
    </article>
  );
}
