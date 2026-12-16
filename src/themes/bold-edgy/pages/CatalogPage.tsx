import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import { useInfiniteProducts } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { findRelation, prevalenceName } from "@core/api/models";
import { ProductCard } from "@bold/components/catalog/ProductCard";
import {
  FiltersPanel,
  type FilterValues,
} from "@bold/components/catalog/FiltersPanel";
import { SortSelect, type SortId } from "@bold/components/catalog/SortSelect";
import { Breadcrumbs } from "@bold/components/catalog/Breadcrumbs";
import { Drawer } from "@bold/components/ui/Drawer";
import { Skeleton } from "@bold/components/ui/Skeleton";
import { ApiError } from "@core/api/client";

const PAGE_SIZE = 24;

export default function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const saleType = useScope((s) => s.saleType);

  const q = params.get("q") ?? "";
  const sort = (params.get("sort") as SortId) ?? "popularityDesc";

  const [filters, setFilters] = useState<FilterValues>({});
  useEffect(() => {
    setFilters({});
  }, [saleType]);

  const [mobileOpen, setMobileOpen] = useState(false);
  const activeFilterCount = useMemo(
    () => Object.values(filters).filter((v) => v && v.length > 0).length,
    [filters],
  );

  const productsQuery = useMemo(
    () => ({
      saleType,
      pageSize: PAGE_SIZE,
      search: q || undefined,
      sortingOption: sort,
      filters: Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v && v.length > 0),
      ),
    }),
    [saleType, q, sort, filters],
  );

  const {
    data,
    isPending,
    isPlaceholderData,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteProducts(productsQuery);

  const items = useMemo(
    () => data?.pages.flatMap((p) => p.items) ?? [],
    [data],
  );
  const firstPage = data?.pages[0];
  const totalItems = firstPage?.totalItems ?? 0;
  const filterModels = firstPage?.filters ?? [];
  const relations = firstPage?.relations;

  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        }
      },
      { rootMargin: "800px 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  function setQueryParam(key: string, value: string | null) {
    const next = new URLSearchParams(params);
    if (value === null || value === "") next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: false });
  }

  return (
    <section className="container-max py-20 text-bone-50">
      <header className="mb-12 space-y-6">
        <Breadcrumbs
          items={[
            { label: "Home", to: "/demo/bold" },
            { label: q ? `Search · "${q}"` : "All products" },
          ]}
        />
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h1 className="font-display font-black tracking-[-0.02em] text-6xl md:text-8xl uppercase leading-[0.92]">
            {q ? (
              <>
                Search<br />
                <span className="italic text-acid">"{q}"</span>
              </>
            ) : (
              <>
                The
                <br />
                <span className="italic text-acid">menu</span>
              </>
            )}
          </h1>
          <div className="flex flex-col items-end gap-2">
            <span className="text-mono text-[12px] text-stone-400">
              {String(items.length).padStart(3, "0")} / {String(totalItems).padStart(3, "0")} ITEMS
            </span>
            <div className="flex items-center gap-3">
              {/* Mobile filters trigger lives next to the sort select */}
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 h-9 px-4 border border-ink-700 hover:border-acid hover:text-acid text-mono text-[12px] transition-colors"
                data-cursor="hover"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.6} />
                FILTERS
                {activeFilterCount > 0 && (
                  <span className="ml-1 inline-grid place-items-center min-w-[18px] h-[18px] px-1 bg-acid text-ink-950 text-mono text-[12px] font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </button>
              <SortSelect value={sort} onChange={(v) => setQueryParam("sort", v)} hideLabelOnMobile />
            </div>
          </div>
        </div>
      </header>

      {error ? (
        <CatalogError error={error} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start">
          {/* Product grid — fills the row except the right rail */}
          <div className="lg:col-span-9 grid grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
            {isPending &&
              Array.from({ length: 6 }).map((_, i) => (
                <CardSkeleton key={`S${i}`} />
              ))}
            {items.map((p, i) => {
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
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.55,
                    delay: Math.min(i, 6) * 0.04,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <ProductCard
                    product={p}
                    brandName={brand?.name}
                    categoryName={category?.name}
                    strainType={prevalenceName(strain?.prevalence)}
                  />
                </motion.div>
              );
            })}
          </div>

          {/* Right-rail filter panel — narrower, sticky, hidden on mobile.
              Internal max-height + overflow + data-lenis-prevent so the
              filter list scrolls independently when it gets tall. */}
          <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-32 self-start">
            <div
              data-lenis-prevent
              className="bg-ink-800 border border-ink-700 max-h-[calc(100vh-9rem)] overflow-y-auto [scrollbar-width:thin]"
            >
              <div className="px-5 py-4 border-b border-ink-700">
                <p className="text-mono text-[12px] text-acid">▶ FILTERS</p>
                <p className="font-display font-black uppercase italic tracking-[-0.02em] text-2xl mt-1 text-bone-50">
                  Refine
                </p>
              </div>
              <div className="px-5 py-4">
                <FiltersPanel
                  filters={filterModels}
                  values={filters}
                  onChange={setFilters}
                  onReset={() => setFilters({})}
                  pending={isPlaceholderData}
                />
              </div>
            </div>
          </aside>
        </div>
      )}

      <div ref={sentinelRef} className="h-px" aria-hidden />

      {isFetchingNextPage && (
        <p className="mt-12 text-center text-mono text-[12px] text-acid animate-[acid-flicker_1s_ease-in-out_infinite]">
          ▶ LOADING MORE
        </p>
      )}
      {!isPending && !hasNextPage && items.length > 0 && (
        <p className="mt-12 text-center text-mono text-[12px] text-stone-400">
          ◼ END OF SHELF
        </p>
      )}

      {/* Mobile filters sheet */}
      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        side="right"
        width="92vw"
        ariaLabel="Filters"
      >
        <header className="flex items-center justify-between px-5 py-4 border-b border-ink-700">
          <div>
            <p className="text-mono text-[12px] text-acid">▶ FILTERS</p>
            <p className="font-display font-black uppercase italic tracking-[-0.02em] text-2xl text-bone-50">
              Refine
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close filters"
            className="h-10 w-10 grid place-items-center border border-ink-700 hover:border-acid hover:text-acid transition-colors"
            data-cursor="hover"
          >
            <X className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-4">
          <FiltersPanel
            filters={filterModels}
            values={filters}
            onChange={setFilters}
            onReset={() => setFilters({})}
            pending={isPlaceholderData}
          />
        </div>
        <footer className="border-t border-ink-700 p-5">
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="w-full h-12 bg-acid text-ink-950 hover:bg-scarlet hover:text-bone-50 transition-colors text-mono text-sm font-bold"
            data-cursor="hover"
          >
            APPLY · {String(totalItems).padStart(3, "0")} ITEMS
          </button>
        </footer>
      </Drawer>
    </section>
  );
}

function CardSkeleton() {
  return (
    <div className="skeleton-outline p-5 space-y-4">
      <Skeleton className="h-3 w-2/3" />
      <Skeleton className="aspect-square max-w-[260px] mx-auto" />
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  );
}

function CatalogError({ error }: { error: unknown }) {
  const isApi = error instanceof ApiError;
  const status = isApi ? (error as ApiError).status : null;
  return (
    <div className="py-32 text-center">
      <p className="font-display font-black uppercase italic text-4xl text-scarlet">
        ◼ Catalog offline
      </p>
      <p className="mt-3 text-stone-400 text-mono text-sm max-w-md mx-auto">
        {status === 401
          ? "api-demo rejected the request. For local development, check VITE_API_KEY in .env.local and restart the server."
          : status === 403
            ? "Access denied. For local development, check VITE_API_KEY and VITE_STORE_ID in .env.local, then restart the server."
            : isApi
              ? `The API responded with ${status}.`
              : "api-demo.sweedpos.com isn't reachable from this network. Check your connection and reload."}
      </p>
    </div>
  );
}
