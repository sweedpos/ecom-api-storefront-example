import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { SlidersHorizontal, X } from "lucide-react";
import { useCategory, useInfiniteProducts } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { ProductGrid } from "@bold/components/catalog/ProductGrid";
import { Skeleton } from "@bold/components/ui/Skeleton";
import { SortSelect, type SortId } from "@bold/components/catalog/SortSelect";
import { Breadcrumbs } from "@bold/components/catalog/Breadcrumbs";
import {
  FiltersPanel,
  type FilterValues,
} from "@bold/components/catalog/FiltersPanel";
import { Drawer } from "@bold/components/ui/Drawer";
import { ParallaxImage } from "@core/motion/ParallaxImage";
import { filtersToQuery } from "@core/api/models";
import { poolImage } from "@core/lib/promoImages";

const PAGE_SIZE = 24;

export default function CategoryPage() {
  const { categoryId = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const saleType = useScope((s) => s.saleType);
  const sort = (params.get("sort") as SortId) ?? "popularityDesc";

  const { data: catData, isPending: catPending } = useCategory(
    categoryId,
    saleType,
  );
  const cat = catData?.category;
  const categoryFilters = useMemo(
    () =>
      cat?.filters
        ? filtersToQuery(cat.filters)
        : { category: [String(categoryId)] },
    [cat?.filters, categoryId],
  );

  const [refineFilters, setRefineFilters] = useState<FilterValues>({});
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  useEffect(() => {
    setRefineFilters({});
  }, [categoryId, saleType]);

  const activeFilterCount = Object.values(refineFilters).reduce(
    (acc, v) => acc + (v?.length ?? 0),
    0,
  );

  const productsQuery = useMemo(
    () => ({
      saleType,
      pageSize: PAGE_SIZE,
      sortingOption: sort,
      filters: {
        ...categoryFilters,
        ...Object.fromEntries(
          Object.entries(refineFilters).filter(([, v]) => v && v.length > 0),
        ),
      },
    }),
    [saleType, sort, categoryFilters, refineFilters],
  );

  const {
    data: pData,
    isPending: pPending,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteProducts(productsQuery);

  const items = useMemo(
    () => pData?.pages.flatMap((p) => p.items) ?? [],
    [pData],
  );
  const firstPage = pData?.pages[0];
  const totalItems = firstPage?.totalItems ?? 0;
  const filterModels = firstPage?.filters ?? [];
  const relations = firstPage?.relations;

  // Hide refinement filters that duplicate the locked-in category filter.
  const refineFilterModels = filterModels.filter(
    (f) => !(f.key in categoryFilters),
  );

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
      { rootMargin: "600px 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const cover = poolImage(`category-${categoryId}`, { w: 2400, h: 1100 });

  function setQueryParam(key: string, value: string | null) {
    const next = new URLSearchParams(params);
    if (value === null || value === "") next.delete(key);
    else next.set(key, value);
    setParams(next);
  }

  return (
    <section>
      <ParallaxImage
        src={cover}
        alt={cat?.name ?? ""}
        className="h-48 md:h-72 w-full bg-bone-100"
      />

      <div className="container-max py-12">
        <Breadcrumbs
          items={[
            { label: "Home", to: "/demo/bold" },
            { label: "All products", to: "/products" },
            { label: cat?.name ?? "Category" },
          ]}
        />

        <div className="mt-6 flex flex-wrap items-end gap-y-4 gap-x-10 justify-between">
          <h1 className="font-display text-5xl md:text-6xl">
            {catPending ? <Skeleton className="h-12 w-72" /> : cat?.name ?? "—"}
          </h1>
          {cat?.description && (
            <p className="max-w-md text-stone-600">{cat.description}</p>
          )}
        </div>

        {cat?.children && cat.children.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-2">
            {cat.children.map((c) => (
              <Link
                key={c.id}
                to={`/demo/bold/categories/${c.id}`}
                className="inline-flex items-center px-4 h-8 border border-ink-700 rounded-full text-base hover:bg-ink-950 hover:text-bone-50 transition-colors"
                data-cursor="hover"
              >
                {c.name}
              </Link>
            ))}
          </div>
        )}

        <div className="mt-12 grid grid-cols-1 md:grid-cols-12 gap-x-10 gap-y-10 items-start">
          {/* Products on the left, filter rail on the right (desktop)
              or behind a drawer (mobile). Mirrors the catalog page. */}
          <div className="md:col-span-9 lg:col-span-9 md:order-1">
            <div className="flex items-center justify-between border-b border-ink-700 pb-4 mb-12 gap-4">
              <div className="flex items-center gap-3">
                {refineFilterModels.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(true)}
                    className="md:hidden inline-flex items-center gap-2 h-9 px-4 border border-ink-700 hover:border-acid hover:text-acid text-mono text-[12px] transition-colors"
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
                )}
                <p className="text-sm text-stone-600">
                  {items.length} of {totalItems}
                  {totalItems === 1 ? " item" : " items"}
                </p>
              </div>
              <SortSelect value={sort} onChange={(v) => setQueryParam("sort", v)} hideLabelOnMobile />
            </div>

            <ProductGrid
              items={items}
              relations={relations}
              isPending={pPending}
              error={error}
              pageSize={PAGE_SIZE}
            />

            <div ref={sentinelRef} className="h-px" aria-hidden />

            {isFetchingNextPage && (
              <p className="mt-12 text-center text-stone-500">Loading more…</p>
            )}
            {!pPending && !hasNextPage && items.length > 0 && (
              <p className="mt-12 text-center text-base text-stone-400">
                That's the whole shelf.
              </p>
            )}
          </div>

          <aside className="hidden md:block md:col-span-3 lg:col-span-3 md:order-2 md:sticky md:top-32 self-start">
            {refineFilterModels.length > 0 && (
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
                    filters={refineFilterModels}
                    values={refineFilters}
                    onChange={setRefineFilters}
                    onReset={() => setRefineFilters({})}
                  />
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Mobile filters sheet — Drawer matches CatalogPage's bold pattern. */}
      <Drawer
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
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
            onClick={() => setMobileFiltersOpen(false)}
            aria-label="Close filters"
            className="h-10 w-10 grid place-items-center border border-ink-700 hover:border-acid hover:text-acid transition-colors"
            data-cursor="hover"
          >
            <X className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-4">
          <FiltersPanel
            filters={refineFilterModels}
            values={refineFilters}
            onChange={setRefineFilters}
            onReset={() => setRefineFilters({})}
          />
        </div>
        <footer className="border-t border-ink-700 p-5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(false)}
            className="w-full h-12 bg-acid text-ink-950 hover:bg-bone-50 transition-colors text-mono text-sm font-bold"
            data-cursor="hover"
          >
            APPLY · {String(totalItems).padStart(3, "0")} ITEMS
          </button>
        </footer>
      </Drawer>
    </section>
  );
}
