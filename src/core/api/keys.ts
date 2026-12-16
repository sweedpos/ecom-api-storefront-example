import { config } from "./client";

type SaleType = "Recreational" | "Medical";

export type ProductsQuery = {
  saleType: SaleType;
  page: number;
  pageSize: number;
  search?: string;
  sortingOption?: string;
  filters?: Record<string, string[] | string | undefined>;
};

export const queryKeys = {
  stores: () => ["stores"] as const,
  store: () => ["store", config.storeId] as const,
  categories: (saleType: SaleType) =>
    ["categories", config.storeId, saleType] as const,
  category: (id: string | number, saleType: SaleType) =>
    ["category", config.storeId, id, saleType] as const,
  products: (q: ProductsQuery) => ["products", config.storeId, q] as const,
  product: (id: string | number, saleType: SaleType) =>
    ["product", config.storeId, id, saleType] as const,
  carousels: (saleType: SaleType, page: number, pageSize: number) =>
    ["carousels", config.storeId, saleType, page, pageSize] as const,
  carousel: (id: string | number) =>
    ["carousel", config.storeId, id] as const,
  promotions: (saleType: SaleType, page: number, pageSize: number) =>
    ["promotions", config.storeId, saleType, page, pageSize] as const,
  promotion: (id: string | number) =>
    ["promotion", config.storeId, id] as const,
  brands: (saleType: SaleType, page: number, pageSize: number) =>
    ["brands", config.storeId, saleType, page, pageSize] as const,
  brand: (id: string | number) => ["brand", config.storeId, id] as const,
};
