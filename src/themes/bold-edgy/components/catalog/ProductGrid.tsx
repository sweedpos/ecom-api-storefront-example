import type {
  CatalogProductModel,
  CatalogRelationsModel,
} from "@core/api/models";
import { findRelation, prevalenceName } from "@core/api/models";
import { ProductCard } from "./ProductCard";
import { Skeleton } from "@bold/components/ui/Skeleton";
import { RevealOnScroll } from "@core/motion/RevealOnScroll";
import { ApiError } from "@core/api/client";

export function ProductGrid({
  items,
  relations,
  isPending,
  error,
  pageSize = 12,
  emptyState,
  onResetFilters,
}: {
  items: CatalogProductModel[];
  relations?: CatalogRelationsModel;
  isPending?: boolean;
  error?: unknown;
  pageSize?: number;
  emptyState?: React.ReactNode;
  onResetFilters?: () => void;
}) {
  if (error) {
    const isApi = error instanceof ApiError;
    const status = isApi ? (error as ApiError).status : null;
    return (
      <div className="py-24 md:py-32 px-6 text-center">
        <p className="text-mono text-[12px] uppercase tracking-[0.3em] text-scarlet mb-4">
          ◼ CATALOG OFFLINE
        </p>
        <p className="font-display font-black italic uppercase text-4xl md:text-6xl max-w-2xl mx-auto leading-[0.95]">
          We can't load the menu right now.
        </p>
        <p className="mt-5 text-bone-50/70 max-w-md mx-auto text-base leading-relaxed">
          {status === 401
            ? "Authentication failed for this store. The site key is missing or expired."
            : status === 403
              ? "Access denied. For local development, check VITE_API_KEY and VITE_STORE_ID in .env.local, then restart the server."
              : status === 404
                ? "This store isn't currently published. Check back shortly."
                : isApi
                  ? `The catalog service returned an error (${status}). Try again in a moment.`
                  : "We couldn't reach the catalog service. Check your connection and try again."}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          data-cursor="hover"
          className="mt-8 inline-flex items-center gap-2 h-11 px-6 border border-ink-700 hover:border-acid hover:text-acid text-mono text-[12px] uppercase tracking-[0.25em] transition-colors"
        >
          TRY AGAIN
        </button>
      </div>
    );
  }

  if (isPending) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12">
        {Array.from({ length: pageSize }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-[4/5]" />
            <Skeleton className="h-3 w-1/3" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-1/4" />
          </div>
        ))}
      </div>
    );
  }
  if (items.length === 0) {
    return (
      <div className="py-24 md:py-32 px-6 text-center">
        <p className="text-mono text-[12px] uppercase tracking-[0.3em] text-acid mb-4">
          ▼ NOTHING IN STOCK
        </p>
        <p className="font-display font-black italic uppercase text-4xl md:text-6xl max-w-xl mx-auto leading-[0.95]">
          {emptyState ?? "No products match your filters."}
        </p>
        <p className="mt-5 text-bone-50/70 max-w-md mx-auto text-base leading-relaxed">
          Loosen a filter or browse the full menu to see what's on the shelf this drop.
        </p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            data-cursor="hover"
            className="mt-8 inline-flex items-center gap-2 h-11 px-6 border border-ink-700 hover:border-acid hover:text-acid text-mono text-[12px] uppercase tracking-[0.25em] transition-colors"
          >
            RESET FILTERS
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12">
      {items.map((p, i) => {
        const brandName = findRelation(
          relations?.brands,
          p.attributeIds?.brandId,
        )?.name;
        const strain = findRelation(
          relations?.strains,
          p.attributeIds?.strainId,
        );
        const categoryName = findRelation(
          relations?.categories,
          p.attributeIds?.categoryId,
        )?.name;
        return (
          <RevealOnScroll
            key={p.id}
            delay={Math.min(i, 8) * 0.04}
            variant="fade-up"
          >
            <ProductCard
              product={p}
              brandName={brandName}
              categoryName={categoryName}
              strainType={prevalenceName(strain?.prevalence)}
            />
          </RevealOnScroll>
        );
      })}
    </div>
  );
}
