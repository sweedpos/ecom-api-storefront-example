/**
 * Zod schemas for the sign-in/registration form steps (SignInPage.tsx, both themes).
 * Shared here rather than duplicated per-theme since these are validation rules, not
 * presentation — the two themes render identical fields with different styling.
 */
import { z } from "zod";
import { isOldEnough, MIN_AGE } from "@core/store/scope";

export const emailStepSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

export const otpStepSchema = z.object({
  code: z.string().min(1, "Enter the code we sent you"),
});

export const registerStepSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  birthDate: z
    .string()
    .min(1, "Date of birth is required")
    .refine((d) => isOldEnough(d), {
      message: `You must be at least ${MIN_AGE} years old to create an account.`,
    }),
  // Plain `z.string()` (no `.optional()`) for these two: the form's `defaultValues`
  // always supplies `""`, never `undefined` — TanStack Form requires the schema's
  // inferred input type to match `defaultValues` exactly, and `.optional()` would
  // widen it to `string | undefined`, which doesn't fit.
  medicalId: z.string(),
  // Registration requires a phone number (400: "Field 'Phone' is required"). The input
  // strips non-digits as typed (see SignInPage.tsx), so this only ever sees digits: either
  // 10 (a bare US/Canada number) or 11 with a leading `1` (the NANP country code).
  phone: z
    .string()
    .min(1, "Phone number is required")
    .regex(/^1?\d{10}$/, "Enter a valid U.S. phone number"),
  phoneCode: z.string(),
});

/** Strips an optional leading NANP country code (`1`) so the API always receives a bare
 *  10-digit number, regardless of whether the user typed it with or without the `1`. Only
 *  meaningful for input that already passed `registerStepSchema.shape.phone`. */
export function normalizeUsPhone(phone: string): string {
  return phone.length === 11 && phone.startsWith("1") ? phone.slice(1) : phone;
}

/**
 * TanStack Form's `field.state.meta.errors` entries are Standard Schema issue objects
 * (`{message, path}`) for a Zod validator, not plain strings — rendering one directly
 * prints "[object Object]". Extract the message defensively either way.
 */
export function formFieldErrorMessage(error: unknown): string {
  if (typeof error === "string") return error;
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message: unknown }).message;
    if (typeof message === "string") return message;
  }
  return "Invalid value";
}
