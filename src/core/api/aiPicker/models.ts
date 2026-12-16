/**
 * The demo AI Picker (`src/core/lib/aiPicker.ts` and `src/core/store/aiPicker.ts`)
 * computes wizard steps client-side instead of calling these endpoints.
 */
import type { ApiFilter, CatalogProductModel, CatalogRelationsModel } from "../models";

export type AiPickerQuestionType = "category" | "effect" | "flavor" | "strength";

export type AiPickerFilterOption = {
  name: string;
  value: string;
  icon: { image: { source: string; type?: string } };
};

/** The question's selectable options as a catalog-style filter; `key` matches the question type. */
export type AiPickerQuestionFilter = {
  key: string;
  name: string;
  type: "single" | "multiple" | "range";
  options: AiPickerFilterOption[];
};

export type AiPickerQuestion = { type: AiPickerQuestionType; filter: AiPickerQuestionFilter };

export type AiPickerModel = { questions: AiPickerQuestion[] };
export type GetAiPickerResponse = { aiPicker: AiPickerModel };

export type AiPickerProductMatch = { percent: number; appliedFilters: ApiFilter[] };
export type AiPickerProduct = { product: CatalogProductModel; match: AiPickerProductMatch };

export type GetAiPickerProductsResponse = {
  items: AiPickerProduct[];
  relations: CatalogRelationsModel;
};
