import type { SaleType } from "@core/api/models";

/**
 * Configurable selection rules for the embeddable Product Carousel. Each rule
 * resolves to a TanStack-Query-friendly `useProducts` query input —
 * sorting + filters — without hard-coding the live `Scope.SaleType`.
 */
export type ProductCarouselRule =
  | "bestSellers"
  | "newArrivals"
  | "popular"
  | "onSale"
  | "priceLow"
  | "alphabetical";

export const RULE_LABELS: Record<ProductCarouselRule, string> = {
  bestSellers: "Best sellers",
  newArrivals: "New arrivals",
  popular: "Most popular",
  onSale: "On offer",
  priceLow: "Friendly pricing",
  alphabetical: "A → Z",
};

export function ruleToQuery(
  rule: ProductCarouselRule,
  saleType: SaleType,
  pageSize = 8,
) {
  switch (rule) {
    case "bestSellers":
    case "popular":
      return {
        saleType,
        page: 1,
        pageSize,
        sortingOption: "popularityDesc" as const,
        filters: {},
      };
    case "newArrivals":
      return {
        saleType,
        page: 1,
        pageSize,
        sortingOption: "createdDesc" as const,
        filters: {},
      };
    case "onSale":
      // The API doesn't expose a server-side "promoted" filter; the
      // consumer should client-side filter on `variants[].promotionIds`
      // after the fetch. We still pull popularity-sorted to maximise
      // the chance the page surfaces something relevant.
      return {
        saleType,
        page: 1,
        pageSize: pageSize * 2,
        sortingOption: "popularityDesc" as const,
        filters: {},
      };
    case "priceLow":
      return {
        saleType,
        page: 1,
        pageSize,
        sortingOption: "priceAsc" as const,
        filters: {},
      };
    case "alphabetical":
      return {
        saleType,
        page: 1,
        pageSize,
        sortingOption: "alphabeticalAsc" as const,
        filters: {},
      };
  }
}
