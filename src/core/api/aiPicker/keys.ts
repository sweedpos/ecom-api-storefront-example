import { config } from "../client";
import type { AiPickerQuestionType } from "./models";

export const aiPickerKeys = {
  aiPicker: (saleType: string, questions?: AiPickerQuestionType[]) =>
    ["aiPicker", config.storeId, saleType, questions ?? []] as const,
  products: (saleType: string, filters: Record<string, string[] | string | undefined>) =>
    ["aiPickerProducts", config.storeId, saleType, filters] as const,
};
