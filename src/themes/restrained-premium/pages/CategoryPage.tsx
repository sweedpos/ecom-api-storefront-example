import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { SlidersHorizontal, X } from "lucide-react";
import { useCategory, useInfiniteProducts } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { ProductGrid } from "@restrained/components/catalog/ProductGrid";
import { Skeleton } from "@restrained/components/ui/Skeleton";
import { SortSelect, type SortId } from "@restrained/components/catalog/SortSelect";
import { Breadcrumbs } from "@restrained/components/catalog/Breadcrumbs";
import {
  FiltersPanel,
  type FilterValues,
} from "@restrained/components/catalog/FiltersPanel";
import { Drawer } from "@restrained/components/ui/Drawer";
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
            { label: "Home", to: "/" },
            { label: "All products", to: "/demo/light/products" },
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
                to={`/demo/light/categories/${c.id}`}
                className="inline-flex items-center px-4 h-8 border border-ink-950/15 rounded-full text-base hover:bg-ink-950 hover:text-bone-50 transition-colors"
                data-cursor="hover"
              >
                {c.name}
              </Link>
            ))}
          </div>
        )}

        {/* Toolbar — same layout as CatalogPage: count moves to its own
            line on mobile so Filter + Sort have room without crushing. */}
        <div className="mt-10 mb-10 pb-4 border-b border-ink-950/10">
          <p className="md:hidden text-sm text-stone-600 mb-3">
            {items.length} of {totalItems}
            {totalItems === 1 ? " item" : " items"}
          </p>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {refineFilterModels.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  data-cursor="hover"
                  className="md:hidden inline-flex items-center gap-2 h-9 px-4 rounded-full border border-ink-950/15 hover:border-emerald-deep hover:text-emerald-deep transition-colors"
                >
                  <SlidersHorizontal className="h-4 w-4" strokeWidth={1.4} />
                  <span className="text-sm uppercase tracking-[0.25em]">
                    Filter{activeFilterCount > 0 ? ` · ${activeFilterCount}` : ""}
                  </span>
                </button>
              )}
              <p className="hidden md:block text-sm text-stone-600">
                {items.length} of {totalItems}
                {totalItems === 1 ? " item" : " items"}
              </p>
            </div>
            <SortSelect
              value={sort}
              onChange={(v) => setQueryParam("sort", v)}
              hideLabelOnMobile
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-x-10 gap-y-10">
          <aside className="hidden md:block md:col-span-3 lg:col-span-3">
            {refineFilterModels.length > 0 && (
              <div
                data-lenis-prevent
                className="sticky top-24 max-h-[calc(100vh-6rem)] overflow-y-auto pr-2 [scrollbar-width:thin]"
              >
                <FiltersPanel
                  filters={refineFilterModels}
                  values={refineFilters}
                  onChange={setRefineFilters}
                  onReset={() => setRefineFilters({})}
                />
              </div>
            )}
          </aside>

          <div className="md:col-span-9 lg:col-span-9">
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
        </div>
      </div>

      <Drawer
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        side="left"
        ariaLabel="Filters"
        width="360px"
      >
        <header className="px-6 pt-6 pb-4 flex items-center justify-between border-b border-ink-950/10">
          <p className="font-display text-2xl">Refine</p>
          <button
            onClick={() => setMobileFiltersOpen(false)}
            aria-label="Close filters"
            className="h-10 w-10 grid place-items-center rounded-full hover:bg-ink-950/5"
            data-cursor="hover"
          >
            <X className="h-5 w-5" strokeWidth={1.4} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 pb-8">
          <FiltersPanel
            filters={refineFilterModels}
            values={refineFilters}
            onChange={setRefineFilters}
            onReset={() => setRefineFilters({})}
          />
        </div>
      </Drawer>
    </section>
  );
}
