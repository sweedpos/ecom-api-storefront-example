/**
 * Zod schema for the checkout wizard's guest contacts step (CheckoutPage, both themes).
 * Maps 1:1 onto `GuestCustomer` — see models.ts. Shared here rather than duplicated per-theme,
 * same rationale as users/validation.ts: these are validation rules, not presentation.
 */
import { z } from "zod";
import { isOldEnough, MIN_AGE } from "@core/store/scope";

export const checkoutContactsSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  // Plain `z.string()` (no `.optional()`) throughout — the form's `defaultValues` always
  // supplies `""`, never `undefined`, and TanStack Form requires the schema's inferred input
  // type to match `defaultValues` exactly. Same convention as users/validation.ts.
  phone: z
    .string()
    .min(1, "Phone number is required")
    .regex(/^1?\d{10}$/, "Enter a valid U.S. phone number"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  birthDate: z
    .string()
    .min(1, "Date of birth is required")
    .refine((d) => isOldEnough(d), {
      message: `You must be at least ${MIN_AGE} years old to check out.`,
    }),
});
