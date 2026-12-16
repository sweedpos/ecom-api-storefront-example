import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
  type UseQueryResult,
} from "@tanstack/react-query";
import { apiGet, config, storePath } from "./client";
import { queryKeys, type ProductsQuery } from "./keys";
import type {
  GetBrandResponse,
  GetBrandsResponse,
  GetCarouselResponse,
  GetCarouselsResponse,
  GetCategoriesResponse,
  GetCategoryResponse,
  GetProductResponse,
  GetProductsResponse,
  GetPromotionResponse,
  GetPromotionsResponse,
  GetStoreResponse,
  GetStoresResponse,
  SaleType,
} from "./models";

/** `GET /v2/stores` — no `storeId` in the path, so this bypasses `storePath()`. */
export function useStores(): UseQueryResult<GetStoresResponse> {
  return useQuery({
    queryKey: queryKeys.stores(),
    queryFn: () => apiGet<GetStoresResponse>("/v2/stores"),
  });
}

export function useStore(): UseQueryResult<GetStoreResponse> {
  return useQuery({
    queryKey: queryKeys.store(),
    queryFn: () => apiGet<GetStoreResponse>(storePath()),
  });
}

export function useCategories(saleType: SaleType) {
  return useQuery({
    queryKey: queryKeys.categories(saleType),
    queryFn: () =>
      apiGet<GetCategoriesResponse>(storePath("/categories"), {
        "Scope.SaleType": saleType.toLowerCase(),
      }),
  });
}

export function useCategory(id: string | undefined, saleType: SaleType) {
  return useQuery({
    queryKey: queryKeys.category(id ?? "", saleType),
    queryFn: () =>
      apiGet<GetCategoryResponse>(storePath(`/categories/${id}`), {
        "Scope.SaleType": saleType.toLowerCase(),
      }),
    enabled: !!id,
  });
}

function buildProductsQuery(q: ProductsQuery) {
  const params: Record<string, string | number | string[] | undefined> = {
    "Scope.SaleType": q.saleType.toLowerCase(),
    "Pagination.Page": q.page,
    "Pagination.PageSize": q.pageSize,
    Search: q.search,
    SortingOption: q.sortingOption,
  };
  if (q.filters) {
    for (const [key, value] of Object.entries(q.filters)) {
      if (!value) continue;
      params[`Filters.${key}`] = value as string | string[];
    }
  }
  return params;
}

export function useProducts(q: ProductsQuery) {
  return useQuery({
    queryKey: queryKeys.products(q),
    queryFn: () =>
      apiGet<GetProductsResponse>(
        storePath("/products"),
        buildProductsQuery(q),
      ),
  });
}

/**
 * Paginated catalog as one ever-growing list. Catalog page renders the
 * flattened pages and triggers `fetchNextPage` on scroll-end intersect.
 */
export function useInfiniteProducts(q: Omit<ProductsQuery, "page">) {
  return useInfiniteQuery({
    queryKey: ["productsInfinite", config.storeId, q] as const,
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      apiGet<GetProductsResponse>(
        storePath("/products"),
        buildProductsQuery({ ...q, page: pageParam as number }),
      ),
    getNextPageParam: (last, all) => {
      const total = last.totalItems ?? 0;
      const loaded = all.reduce((s, p) => s + p.items.length, 0);
      return loaded < total ? all.length + 1 : undefined;
    },
    // Toggling a filter changes the queryKey. Without keepPreviousData
    // the old pages get cleared the moment a checkbox flips and the
    // filter rail (driven by firstPage.filters) blinks empty until the
    // refetch lands. Holding the previous response lets the panel stay
    // mounted; the UI uses `isPlaceholderData` to dim it instead.
    placeholderData: keepPreviousData,
  });
}

export function useProduct(id: string | undefined, saleType: SaleType) {
  return useQuery({
    queryKey: queryKeys.product(id ?? "", saleType),
    queryFn: () =>
      apiGet<GetProductResponse>(storePath(`/products/${id}`), {
        "Scope.SaleType": saleType.toLowerCase(),
      }),
    enabled: !!id,
  });
}

export function useCarousels(saleType: SaleType, page = 1, pageSize = 10) {
  return useQuery({
    queryKey: queryKeys.carousels(saleType, page, pageSize),
    queryFn: () =>
      apiGet<GetCarouselsResponse>(storePath("/carousels"), {
        "Scope.SaleType": saleType.toLowerCase(),
        "Pagination.Page": page,
        "Pagination.PageSize": pageSize,
      }),
  });
}

export function useCarousel(id: string | undefined, saleType: SaleType) {
  return useQuery({
    queryKey: queryKeys.carousel(id ?? ""),
    queryFn: () =>
      apiGet<GetCarouselResponse>(storePath(`/carousels/${id}`), {
        "Scope.SaleType": saleType.toLowerCase(),
      }),
    enabled: !!id,
  });
}

export function usePromotions(saleType: SaleType, page = 1, pageSize = 10) {
  return useQuery({
    queryKey: queryKeys.promotions(saleType, page, pageSize),
    queryFn: () =>
      apiGet<GetPromotionsResponse>(storePath("/promotions"), {
        "Scope.SaleType": saleType.toLowerCase(),
        "Pagination.Page": page,
        "Pagination.PageSize": pageSize,
      }),
  });
}

export function usePromotion(id: string | undefined, saleType: SaleType) {
  return useQuery({
    queryKey: queryKeys.promotion(id ?? ""),
    queryFn: () =>
      apiGet<GetPromotionResponse>(storePath(`/promotions/${id}`), {
        "Scope.SaleType": saleType.toLowerCase(),
      }),
    enabled: !!id,
  });
}

/**
 * `Scope.SaleType` is required on both the list and detail endpoints, same as
 * carousels/promotions above.
 */
export function useBrands(saleType: SaleType, page = 1, pageSize = 20) {
  return useQuery({
    queryKey: queryKeys.brands(saleType, page, pageSize),
    queryFn: () =>
      apiGet<GetBrandsResponse>(storePath("/brands"), {
        "Scope.SaleType": saleType.toLowerCase(),
        "Pagination.Page": page,
        "Pagination.PageSize": pageSize,
      }),
  });
}

export function useBrand(id: string | undefined, saleType: SaleType) {
  return useQuery({
    queryKey: queryKeys.brand(id ?? ""),
    queryFn: () =>
      apiGet<GetBrandResponse>(storePath(`/brands/${id}`), {
        "Scope.SaleType": saleType.toLowerCase(),
      }),
    enabled: !!id,
  });
}
