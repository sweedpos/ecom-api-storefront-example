import { useMemo } from "react";
import { useParams } from "react-router";
import { useProducts, usePromotion } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { Skeleton } from "@restrained/components/ui/Skeleton";
import { ProductGrid } from "@restrained/components/catalog/ProductGrid";
import { filtersToQuery } from "@core/api/models";
import { promoImage } from "@core/lib/promoImages";

const PAGE_SIZE = 12;

export default function PromotionPage() {
  const { promotionId = "" } = useParams();
  const saleType = useScope((s) => s.saleType);
  const { data, isPending } = usePromotion(promotionId, saleType);
  const p = data?.promotion;
  // Use the curated pool seeded by the promo id so each promotion page
  // gets a stable, deliberate cover instead of a random API banner.
  const promoIndex = promotionId
    ? Math.abs(hashString(promotionId))
    : 0;
  const banner = promoImage(promoIndex, { w: 2400, h: 1100 });

  const productsQuery = useMemo(
    () => ({
      saleType,
      page: 1,
      pageSize: PAGE_SIZE,
      sortingOption: "popularityDesc" as const,
      filters: p?.filters
        ? filtersToQuery(p.filters)
        : { promotion: [promotionId] },
    }),
    [saleType, promotionId, p?.filters],
  );
  const { data: pData, isPending: pPending, error } = useProducts(productsQuery);
  const items = pData?.items ?? [];

  return (
    <article>
      <div className="relative aspect-[16/9] md:aspect-[21/9] bg-ink-950 overflow-hidden">
        {isPending ? (
          <Skeleton className="absolute inset-0" />
        ) : banner ? (
          <img
            src={banner}
            alt={p?.name ?? ""}
            className="w-full h-full object-cover opacity-90"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/30 to-ink-950/80" />
        <div className="container-max relative z-10 flex flex-col justify-end h-full pb-16 text-bone-50">
          <p className="text-sm uppercase tracking-[0.3em] opacity-80">
            Offer
          </p>
          <h1 className="font-display text-5xl md:text-7xl mt-3 max-w-3xl">
            {p?.name ?? "—"}
          </h1>
          {p?.description && (
            <p className="mt-4 max-w-xl opacity-90">{p.description}</p>
          )}
          {p?.schedule && (
            <p className="mt-2 text-sm uppercase tracking-[0.3em] opacity-80">
              Schedule · {p.schedule}
            </p>
          )}
        </div>
      </div>

      <section className="container-max py-20">
        <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
          Products on this offer
        </p>
        <h2 className="font-display text-3xl md:text-4xl mt-3 mb-10">
          What's included.
        </h2>
        <ProductGrid
          items={items}
          relations={pData?.relations}
          isPending={pPending}
          error={error}
          pageSize={PAGE_SIZE}
        />
      </section>
    </article>
  );
}

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return h;
}
