import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { SlidersHorizontal, X } from "lucide-react";
import { useInfiniteProducts } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { ProductGrid } from "@restrained/components/catalog/ProductGrid";
import {
  FiltersPanel,
  type FilterValues,
} from "@restrained/components/catalog/FiltersPanel";
import { SortSelect, type SortId } from "@restrained/components/catalog/SortSelect";
import { Breadcrumbs } from "@restrained/components/catalog/Breadcrumbs";
import { Drawer } from "@restrained/components/ui/Drawer";

const PAGE_SIZE = 24;

export default function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const saleType = useScope((s) => s.saleType);

  const q = params.get("q") ?? "";
  const sort = (params.get("sort") as SortId) ?? "popularityDesc";

  const [filters, setFilters] = useState<FilterValues>({});
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setFilters({});
  }, [saleType]);

  const activeFilterCount = Object.values(filters).reduce(
    (acc, v) => acc + (v?.length ?? 0),
    0,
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

  // Lazy load: when sentinel intersects, fetch next page.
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

  function setQueryParam(key: string, value: string | null) {
    const next = new URLSearchParams(params);
    if (value === null || value === "") next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: false });
  }

  return (
    <section className="container-max py-20">
      <header className="mb-10 space-y-6">
        <Breadcrumbs
          items={[
            { label: "Home", to: "/" },
            { label: q ? `Search · "${q}"` : "All products" },
          ]}
        />
        <h1 className="font-display text-5xl md:text-6xl mt-3">
          {q ? (
            <>
              Search ·{" "}
              <span className="italic text-emerald-deep">"{q}"</span>
            </>
          ) : (
            "All products"
          )}
        </h1>
      </header>

      {/* Toolbar — desktop keeps a single strip with count, filter button
          and sort. On mobile the count moves to its own line above so
          Filter + Sort have room without crushing each other; the Sort
          label is also hidden on mobile (the SortSelect's chip carries
          the current value, which is enough). */}
      <div className="mb-10 pb-4 border-b border-ink-950/10">
        <p className="md:hidden text-sm text-stone-600 mb-3">
          {items.length} of {totalItems}
          {totalItems === 1 ? " item" : " items"}
        </p>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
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
        {/* Desktop: sticky filter rail follows the scroll. Mobile: hidden
            entirely — the toolbar button summons it inside a drawer.
            `data-lenis-prevent` opts this scrollable out of Lenis's
            smooth-scroll hijack, otherwise wheel events bubble to the
            page and the rail itself never scrolls. */}
        <aside className="hidden md:block md:col-span-3 lg:col-span-3">
          <div
            data-lenis-prevent
            className="sticky top-24 max-h-[calc(100vh-6rem)] overflow-y-auto pr-2 [scrollbar-width:thin]"
          >
            <FiltersPanel
              filters={filterModels}
              values={filters}
              onChange={setFilters}
              onReset={() => setFilters({})}
              pending={isPlaceholderData}
            />
          </div>
        </aside>

        <div className="md:col-span-9 lg:col-span-9">
          <ProductGrid
            items={items}
            relations={relations}
            isPending={isPending}
            error={error}
            pageSize={PAGE_SIZE}
          />

          <div ref={sentinelRef} className="h-px" aria-hidden />

          {isFetchingNextPage && (
            <p className="mt-12 text-center text-stone-500">Loading more…</p>
          )}
          {!isPending && !hasNextPage && items.length > 0 && (
            <p className="mt-12 text-center text-base text-stone-400">
              That's the whole shelf.
            </p>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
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
            filters={filterModels}
            values={filters}
            onChange={setFilters}
            onReset={() => setFilters({})}
            pending={isPlaceholderData}
          />
        </div>
      </Drawer>
    </section>
  );
}
