/**
 * Catalog types reflect the responses from https://api-demo.sweedpos.com/ecom.
 * Field names, optional fields and enum casing can differ from the OpenAPI spec.
 *
 * To generate types for the full spec, run `npm run gen:api`.
 */

export type SaleType = "Recreational" | "Medical";

export type ImageRef = {
  source: string;
  type?: string;
};

/** A `{key, values}` filter triple emitted by the API for navigation links. */
export type ApiFilter = {
  key: string;
  values: string[];
};

/* -------------------------------------------------------------------- */
/* Store                                                                */
/* -------------------------------------------------------------------- */

export type StoreImagesModel = {
  png192X192?: string;
  png512X512?: string;
};

export type StoreSettingsModel = {
  timeZoneName?: string;
  images?: StoreImagesModel;
};

export type ContactsModel = {
  address?: string;
  email?: string;
  phone?: string;
};

export type CoordinatesModel = {
  latitude: number;
  longitude: number;
};

export type CityModel = { id: number; name: string };
export type RegionModel = { id: number; name: string };

export type LocationModel = {
  coordinates?: CoordinatesModel;
  region?: RegionModel;
  city?: CityModel;
};

export type StoreModel = {
  id: number;
  name: string;
  slug?: string | null;
  url?: string;
  description?: string | null;
  saleTypes: ("medical" | "recreational")[];
  contacts?: ContactsModel;
  location?: LocationModel;
  settings?: StoreSettingsModel;
};

export type GetStoreResponse = { store: StoreModel };

/** Store summary returned by `GET /v2/stores`. */
export type StoreListItemModel = { id: string; name: string };
export type GetStoresResponse = { stores: StoreListItemModel[] };

/* -------------------------------------------------------------------- */
/* Filters / sort                                                       */
/* -------------------------------------------------------------------- */

export type CatalogFilterTypeEnumModel = "single" | "multiple" | "range";

export type CatalogFilterOptionModel = {
  name: string;
  value: string;
  count?: number;
};

export type CatalogFilterModel = {
  key: string;
  name: string;
  type: CatalogFilterTypeEnumModel;
  options?: CatalogFilterOptionModel[];
  min?: number;
  max?: number;
};

export type SortingOptionEnumModel =
  | "priceAsc"
  | "priceDesc"
  | "alphabeticalAsc"
  | "alphabeticalDesc"
  | "createdAsc"
  | "createdDesc"
  | "popularityDesc"
  | "thcPercentAsc"
  | "thcPercentDesc"
  | "thcMgAsc"
  | "thcMgDesc";

export type SortingOptionModel = {
  value: SortingOptionEnumModel;
  name: string;
};

/* -------------------------------------------------------------------- */
/* Pricing / stock / package                                            */
/* -------------------------------------------------------------------- */

export type PricingModel = {
  base: number;
  sale?: number | null;
};

type VariantPricingSource = {
  pricing?: PricingModel | null;
  prices?: PricingModel | null;
};

export function variantPricing(
  variant: VariantPricingSource | undefined | null,
): PricingModel | undefined {
  const pricing = variant?.pricing ?? variant?.prices ?? undefined;
  return Number.isFinite(pricing?.base) ? pricing : undefined;
}

export type StockModel = {
  quantity: number;
  uom?: string;
};

export type PackageItemSizeModel = {
  value: number;
  uom?: string;
};

export type PackageModel = {
  itemSize?: PackageItemSizeModel | null;
  itemsCount?: number | null;
};

/* -------------------------------------------------------------------- */
/* Compounds (THC/CBD/terpenes) — present on PDP variants only          */
/* -------------------------------------------------------------------- */

export type CompoundEntryModel = {
  type?: string;
  name?: string;
  label?: string;
  value?: number;
  values?: number[];
  unit?: string;
  uom?: string;
};

export type ProductCompoundsModel = {
  thc?: CompoundEntryModel[];
  cbd?: CompoundEntryModel[];
  terpenes?: CompoundEntryModel[];
};

export type DocumentModel = {
  id: string;
  name: string;
  url?: string;
  source?: string;
  type?: "coa" | "attachment" | string;
};

/* -------------------------------------------------------------------- */
/* Catalog list (compact)                                               */
/* -------------------------------------------------------------------- */

export type CatalogVariantModel = {
  id: string;
  /** Opaque key identifying this specific offer — required by `POST /carts` and
   *  `PATCH /carts/{id}/items` to add it (`purchaseKey`, not `id`/`variantId`). */
  purchaseKey: string;
  name?: string;
  images?: ImageRef[];
  stock?: StockModel;
  pricing?: PricingModel | null;
  prices?: PricingModel | null;
  compounds?: ProductCompoundsModel;
  promotionIds?: string[];
};

export type CatalogProductAttributeIds = {
  categoryId?: string;
  brandId?: string;
  strainId?: string;
  qualityLineId?: string;
  productTypeId?: string;
};

export type CatalogProductModel = {
  id: string;
  name: string;
  images?: ImageRef[];
  variants: CatalogVariantModel[];
  attributeIds?: CatalogProductAttributeIds;
};

/** Lists of {id, name, ...} entries used to denormalize attribute IDs. */
export type CatalogRelationsModel = {
  categories?: { id: string; name: string }[];
  /** The images array can be empty. */
  brands?: { id: string; name: string; images: ImageRef[] }[];
  strains?: {
    id: string;
    name: string;
    /**
     * Catalog relations return prevalence as a plain string ("Hybrid"),
     * while the PDP `attributes.strain.prevalence` is `{id, name}`.
     * Tolerate both shapes — `prevalenceName(strain)` resolves it.
     */
    prevalence?: string | { id: string; name: string };
  }[];
  qualityLines?: { id: string; name: string }[];
  productTypes?: { id: string; name: string }[];
};

/** Read the human-readable strain prevalence regardless of API shape. */
export function prevalenceName(
  prevalence: string | { id: string; name: string } | undefined,
): string | undefined {
  if (!prevalence) return undefined;
  return typeof prevalence === "string" ? prevalence : prevalence.name;
}

/** Find an entry by id in an array-shaped relations bucket. */
export function findRelation<T extends { id: string }>(
  rel: T[] | undefined,
  id: string | undefined,
): T | undefined {
  if (!rel || !id) return undefined;
  return rel.find((x) => x.id === id);
}

export type GetProductsResponse = {
  items: CatalogProductModel[];
  totalItems: number;
  filters?: CatalogFilterModel[];
  sortingOptions?: SortingOptionModel[];
  relations?: CatalogRelationsModel;
};

/* -------------------------------------------------------------------- */
/* Brands                                                               */
/* -------------------------------------------------------------------- */

/**
 * A brand with at least one in-stock product. `filters` round-trips into
 * `useProducts`'s `filters.brand` (see `filtersToQuery`) unchanged. A brand the
 * catalog has no record of still appears under its facet name with an empty
 * `images` array — never assume non-empty.
 */
export type BrandModel = {
  id: string;
  name: string;
  filters: ApiFilter[];
  images: ImageRef[];
};

export type GetBrandsResponse = { totalItems: number; items: BrandModel[] };
export type GetBrandResponse = { brand: BrandModel };

/* -------------------------------------------------------------------- */
/* Product detail (PDP)                                                 */
/* -------------------------------------------------------------------- */

export type FilterableNamedEntityModel = {
  id: string;
  name: string;
  filters?: ApiFilter[];
};

export type StrainAttributeModel = FilterableNamedEntityModel & {
  /** Indica/Sativa/Hybrid lookup, served as a nested entity. */
  prevalence?: FilterableNamedEntityModel;
  flavors?: FilterableNamedEntityModel[];
};

/** The images array can be empty. */
export type BrandAttributeModel = FilterableNamedEntityModel & { images: ImageRef[] };

export type ProductDetailsAttributesModel = {
  category?: FilterableNamedEntityModel;
  brand?: BrandAttributeModel;
  strain?: StrainAttributeModel;
  productType?: FilterableNamedEntityModel;
  qualityLine?: FilterableNamedEntityModel;
  effects?: FilterableNamedEntityModel[];
  flavorings?: FilterableNamedEntityModel[];
  scents?: FilterableNamedEntityModel[];
  tags?: FilterableNamedEntityModel[];
};

export type ProductVariantDetailsModel = {
  id: string;
  /** Opaque key identifying this specific offer — required by `POST /carts` and
   *  `PATCH /carts/{id}/items` to add it (`purchaseKey`, not `id`/`variantId`). */
  purchaseKey: string;
  name?: string;
  images?: ImageRef[];
  pricing?: PricingModel | null;
  prices?: PricingModel | null;
  stock?: StockModel;
  package?: PackageModel | null;
  compounds?: ProductCompoundsModel;
  documents?: DocumentModel[];
  promotionIds?: string[];
};

export type ProductDetailsRelationsModel = {
  promotions?: PromotionModel[];
  related?: CatalogProductModel[];
};

export type ProductDetailsModel = {
  id: string;
  name: string;
  description?: string | null;
  images?: ImageRef[];
  variants: ProductVariantDetailsModel[];
  attributes?: ProductDetailsAttributesModel;
};

export type GetProductResponse = {
  product: ProductDetailsModel;
  relations?: ProductDetailsRelationsModel;
};

/* -------------------------------------------------------------------- */
/* Categories                                                           */
/* -------------------------------------------------------------------- */

export type CategoryModel = {
  id: string;
  name: string;
  description?: string | null;
  images?: ImageRef[];
  filters?: ApiFilter[];
  children?: CategoryModel[];
};

export type GetCategoriesResponse = { items: CategoryModel[] };
export type GetCategoryResponse = { category: CategoryModel };

/* -------------------------------------------------------------------- */
/* Carousels                                                            */
/* -------------------------------------------------------------------- */

export type CarouselModel = {
  id: string;
  name: string;
  description?: string | null;
  totalItems: number;
  filters?: ApiFilter[];
};

export type GetCarouselsResponse = {
  items: CarouselModel[];
  totalItems?: number;
};

export type GetCarouselResponse = { carousel: CarouselModel };

/* -------------------------------------------------------------------- */
/* Promotions                                                           */
/* -------------------------------------------------------------------- */

export type BannerModel = {
  source: string;
  type?: "desktop" | "mobile" | string;
};

export type PromotionModel = {
  id: string;
  name: string;
  description?: string | null;
  schedule?: string | null;
  banners?: BannerModel[];
  filters?: ApiFilter[];
};

export type GetPromotionsResponse = {
  items: PromotionModel[];
  totalItems?: number;
};

export type GetPromotionResponse = { promotion: PromotionModel };

/* -------------------------------------------------------------------- */
/* Convenience                                                          */
/* -------------------------------------------------------------------- */

/** Display currency for prices without a currency code. */
export const DEFAULT_CURRENCY = "USD";

export function imageUrl(img: ImageRef | undefined | null): string | undefined {
  if (!img) return undefined;
  return img.source ?? (img as { url?: string }).url;
}

/** Pick the best banner for a viewport. Falls back to the first available. */
export function pickBanner(
  banners: BannerModel[] | undefined,
  prefer: "desktop" | "mobile" = "desktop",
): string | undefined {
  if (!banners?.length) return undefined;
  return (
    banners.find((b) => b.type === prefer)?.source ?? banners[0]?.source
  );
}

/** Convert an `ApiFilter[]` payload into query params for `/products`. */
export function filtersToQuery(
  filters: ApiFilter[] | undefined,
): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const f of filters ?? []) {
    if (!f.values?.length) continue;
    out[f.key] = (out[f.key] ?? []).concat(f.values);
  }
  return out;
}
