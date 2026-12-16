import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { useProducts, usePromotions } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import {
  DEFAULT_CURRENCY,
  filtersToQuery,
  findRelation,
  prevalenceName,
  variantPricing,
  type CatalogProductModel,
  type CatalogRelationsModel,
  type PromotionModel,
} from "@core/api/models";
import { Skeleton } from "@bold/components/ui/Skeleton";
import { Tag } from "@bold/components/ui/Tag";
import { Price } from "@bold/components/ui/Price";
import { RevealOnScroll } from "@core/motion/RevealOnScroll";
import { poolImage } from "@core/lib/promoImages";

const PER_PAGE = 2;

/**
 * Show two products using the first active promotion's filters. Without a
 * promotion, show popular products from the full catalog.
 */
export function FeaturedDuo() {
  const saleType = useScope((s) => s.saleType);
  const [page, setPage] = useState(1);

  const { data: promosData } = usePromotions(saleType, 1, 5);
  const promos = promosData?.items ?? [];
  const activePromo: PromotionModel | undefined = promos[0];
  const filters = useMemo(
    () =>
      activePromo?.filters
        ? filtersToQuery(activePromo.filters)
        : {},
    [activePromo],
  );

  const { data, isPending } = useProducts({
    saleType,
    page,
    pageSize: PER_PAGE,
    sortingOption: "popularityDesc",
    filters,
  });

  const items = data?.items ?? [];
  const total = data?.totalItems ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));

  return (
    <section className="container-max py-24">
      <div className="flex items-end justify-between mb-10 gap-6">
        <div>
          <h2 className="font-display text-4xl md:text-6xl leading-[0.98]">
            Two we'd recommend
            <br />
            <span className="italic text-emerald-deep">this week</span>
          </h2>
          {activePromo ? (
            <Link
              to={`/demo/bold/promotions/${activePromo.id}`}
              className="inline-block mt-4 text-base text-stone-600 hover:text-emerald-deep underline underline-offset-4 decoration-stone-300 hover:decoration-emerald-deep"
            >
              From the “{activePromo.name}” offer →
            </Link>
          ) : null}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-sm uppercase tracking-[0.3em] text-stone-500 hidden md:inline">
            {String(page).padStart(2, "0")} / {String(totalPages).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1 || isPending}
            aria-label="Previous"
            className="h-11 w-11 grid place-items-center rounded-full border border-ink-700 hover:bg-ink-950 hover:text-bone-50 transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink-950"
            data-cursor="hover"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.4} />
          </button>
          <button
            type="button"
            onClick={() => setPage((p) => (p >= totalPages ? p : p + 1))}
            disabled={page >= totalPages || isPending}
            aria-label="Next"
            className="h-11 w-11 grid place-items-center rounded-full border border-ink-700 hover:bg-ink-950 hover:text-bone-50 transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink-950"
            data-cursor="hover"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.4} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
        {isPending &&
          Array.from({ length: PER_PAGE }).map((_, i) => (
            <div key={i} className="space-y-4">
              <Skeleton className="aspect-[5/6]" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-8 w-2/3" />
            </div>
          ))}

        {!isPending &&
          items.map((p, i) => (
            <RevealOnScroll key={p.id} delay={i * 0.08} variant="fade-up">
              <BigCard
                product={p}
                relations={data?.relations}
                index={i}
                offer={activePromo}
              />
            </RevealOnScroll>
          ))}
      </div>
    </section>
  );
}

function BigCard({
  product,
  relations,
  index,
  offer,
}: {
  product: CatalogProductModel;
  relations?: CatalogRelationsModel;
  index: number;
  offer?: PromotionModel;
}) {
  const v = product.variants?.[0];
  const img = poolImage(`featured-${product.id}`, { w: 1400, h: 1700 });
  const brand = findRelation(relations?.brands, product.attributeIds?.brandId);
  const strain = findRelation(relations?.strains, product.attributeIds?.strainId);
  const pricing = variantPricing(v);
  const onOffer = Boolean(offer) ||
    (product.variants?.some((vv) => (vv.promotionIds?.length ?? 0) > 0) ?? false);

  return (
    <Link
      to={`/demo/bold/products/${product.id}`}
      className="group block"
      data-cursor="hover"
    >
      <div className="relative overflow-hidden aspect-[5/6] bg-bone-100">
        <img
          src={img}
          alt={product.name}
          loading={index === 0 ? "eager" : "lazy"}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
        />

        <div className="absolute left-5 top-5 flex flex-col items-start gap-2">
          {onOffer && <Tag tone="emerald">On offer</Tag>}
          {prevalenceName(strain?.prevalence) && (
            <Tag tone="ink">{prevalenceName(strain?.prevalence)}</Tag>
          )}
        </div>

        <div className="absolute right-5 bottom-5 h-12 w-12 grid place-items-center bg-bone-50 text-ink-950 rounded-full transition-transform duration-500 group-hover:bg-emerald-deep group-hover:text-bone-50 group-hover:scale-110">
          <ArrowUpRight className="h-5 w-5" strokeWidth={1.4} />
        </div>
      </div>

      <div className="mt-6 flex items-start justify-between gap-6">
        <div>
          {brand?.name && (
            <p className="text-sm uppercase tracking-[0.25em] text-stone-500">
              {brand.name}
            </p>
          )}
          <p className="font-display text-3xl md:text-4xl mt-2 leading-[1.05]">
            {product.name}
          </p>
        </div>
        {pricing && (
          <Price
            base={pricing.base}
            sale={pricing.sale ?? undefined}
            currency={DEFAULT_CURRENCY}
            size="lg"
            className="shrink-0"
          />
        )}
      </div>
    </Link>
  );
}
