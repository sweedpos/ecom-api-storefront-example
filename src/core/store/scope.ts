import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SaleType } from "@core/api/models";

const defaultSaleType =
  (import.meta.env.VITE_DEFAULT_SALE_TYPE as SaleType) || "Recreational";

type ScopeState = {
  saleType: SaleType;
  ageVerified: boolean;
  /** Date the user attested to (ISO yyyy-mm-dd) when they cleared the
   *  age gate. Optional — older sessions only have the boolean. */
  birthDate: string | null;
  /** Sent as `CartSettings.isResident`. The demo defaults to false because it does not
   *  collect proof of residency, which can affect tax and promotion eligibility. */
  isResident: boolean;
  setSaleType: (s: SaleType) => void;
  acceptAge: (birthDate?: string) => void;
  setResident: (isResident: boolean) => void;
};

export const MIN_AGE = 21;

/** True if `birthDateIso` (yyyy-mm-dd, e.g. from an `<input type="date">`) is a real,
 *  non-future date indicating an age of at least `MIN_AGE` today. Shared by the age gate's
 *  attestation and registration's actual birth-date field, so both enforce the same rule. */
export function isOldEnough(birthDateIso: string, minAge = MIN_AGE): boolean {
  const dob = new Date(birthDateIso);
  if (Number.isNaN(dob.getTime())) return false;
  const now = new Date();
  if (dob > now) return false;
  let age = now.getFullYear() - dob.getFullYear();
  const monthDiff = now.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < dob.getDate())) age--;
  return age >= minAge;
}

export const useScope = create<ScopeState>()(
  persist(
    (set) => ({
      saleType: defaultSaleType,
      ageVerified: false,
      birthDate: null,
      isResident: false,
      setSaleType: (s) => set({ saleType: s }),
      acceptAge: (birthDate) =>
        set({ ageVerified: true, birthDate: birthDate ?? null }),
      setResident: (isResident) => set({ isResident }),
    }),
    { name: "ostara.scope.v1" },
  ),
);
