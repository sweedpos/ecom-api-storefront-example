import type { ProductsQuery } from "@core/api/keys";
import type { SaleType } from "@core/api/models";

/**
 * Configuration for the demo AI Picker — a multi-step wizard that
 * surfaces product recommendations based on the user's choices.
 * The demo builds the product query client-side from the answers.
 */
export type PickerStepId = "format" | "effect" | "strain" | "price";

export type PickerOption = {
  id: string;
  label: string;
  hint?: string;
  /** Optional category-id slot — the API uses these in its filter. */
  categoryId?: string;
  strainPrevalence?: "Indica" | "Sativa" | "Hybrid";
  sortHint?: "priceAsc" | "popularityDesc" | "createdDesc";
};

export type PickerStep = {
  id: PickerStepId;
  question: string;
  helper: string;
  options: PickerOption[];
};

export const STEPS: PickerStep[] = [
  {
    id: "format",
    question: "Pick a format.",
    helper: "What kind of experience are you after?",
    // Hints are short on purpose — they sit alongside an arrow chip on
    // mobile, so anything longer than ~14 chars wraps under the arrow.
    options: [
      { id: "flower", label: "Flower", hint: "Dry herb" },
      { id: "preroll", label: "Pre-rolls", hint: "Ready to go" },
      { id: "edibles", label: "Edibles", hint: "No smoke" },
      { id: "concentrates", label: "Concentrates", hint: "Heavy hitters" },
    ],
  },
  {
    id: "effect",
    question: "What's the mood?",
    helper: "Pick the closest fit — the picker uses popularity within the format you chose.",
    options: [
      { id: "relax", label: "Relax", hint: "Evenings" },
      { id: "energize", label: "Energize", hint: "Daytime" },
      { id: "focus", label: "Focus", hint: "Heads-down" },
      { id: "sleep", label: "Sleep", hint: "Lights out" },
    ],
  },
  {
    id: "strain",
    question: "Strain preference.",
    helper: "Skip if you don't have one — we'll show what's most popular instead.",
    options: [
      { id: "indica", label: "Indica", strainPrevalence: "Indica" },
      { id: "sativa", label: "Sativa", strainPrevalence: "Sativa" },
      { id: "hybrid", label: "Hybrid", strainPrevalence: "Hybrid" },
      { id: "any", label: "No preference" },
    ],
  },
  {
    id: "price",
    question: "Price tier.",
    helper: "We'll surface what fits.",
    options: [
      { id: "any", label: "Any" },
      { id: "value", label: "Value first", hint: "Friendly entry pricing", sortHint: "priceAsc" },
      { id: "premium", label: "Premium", hint: "Top-shelf only", sortHint: "popularityDesc" },
    ],
  },
];

export type PickerAnswers = Partial<Record<PickerStepId, string>>;

/**
 * Map the selected format to a category filter when available. Filter strain
 * prevalence locally because the catalog may not advertise a strain filter.
 */
export function answersToQuery(
  answers: PickerAnswers,
  saleType: SaleType,
): ProductsQuery {
  const sortingOption =
    STEPS[3].options.find((o) => o.id === answers.price)?.sortHint ??
    "popularityDesc";

  return {
    saleType,
    page: 1,
    pageSize: 12,
    sortingOption,
    filters: {},
  };
}

export function answerToStrain(
  answers: PickerAnswers,
): "Indica" | "Sativa" | "Hybrid" | undefined {
  return STEPS[2].options.find((o) => o.id === answers.strain)?.strainPrevalence;
}
