import { useQuery } from "@tanstack/react-query";
import { apiGet, storePath } from "../client";
import { aiPickerKeys } from "./keys";
import type {
  AiPickerQuestionType,
  GetAiPickerProductsResponse,
  GetAiPickerResponse,
} from "./models";
import type { WireSaleType } from "../shared";

/**
 * `questions` narrows/orders which questions come back; omit for all. `category` is always
 * included regardless. Responds 404 when no AI Picker is configured for the store.
 */
export function useAiPicker(saleType: WireSaleType, questions?: AiPickerQuestionType[]) {
  return useQuery({
    queryKey: aiPickerKeys.aiPicker(saleType, questions),
    queryFn: () =>
      apiGet<GetAiPickerResponse>(storePath("/upsells/ai-picker"), {
        "Scope.SaleType": saleType,
        ...(questions?.length ? { Questions: questions } : {}),
      }),
  });
}

/**
 * `filters` keys are question facets (`category`, `effect`, `flavor`, `strength`), values are
 * the answer ids echoed back from `useAiPicker`'s question options — same shape as catalog
 * filters (see `filtersToQuery` in ../models.ts).
 */
export function useAiPickerProducts(
  saleType: WireSaleType,
  filters: Record<string, string[] | string | undefined>,
) {
  return useQuery({
    queryKey: aiPickerKeys.products(saleType, filters),
    queryFn: () => {
      const query: Record<string, string | string[]> = { "Scope.SaleType": saleType };
      for (const [key, value] of Object.entries(filters)) {
        if (!value) continue;
        query[`Filters.${key}`] = value;
      }
      return apiGet<GetAiPickerProductsResponse>(storePath("/upsells/ai-picker/products"), query);
    },
    enabled: Object.values(filters).some(Boolean),
  });
}
