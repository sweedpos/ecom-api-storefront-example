import { useForm } from "@tanstack/react-form";
import { Link } from "react-router";
import { useAuth, selectIsAuthenticated } from "@core/store/auth";
import { useUserProfile } from "@core/api/users/queries";
import { checkoutContactsSchema } from "@core/api/checkout/validation";
import { formFieldErrorMessage, normalizeUsPhone } from "@core/api/users/validation";
import { apiErrorMessage } from "@core/api/client";
import type { GetCheckoutResponse } from "@core/api/checkout/models";
import type { PatchCheckout } from "@core/api/checkout/helpers";
import { Button } from "@restrained/components/ui/Button";

const inputClass =
  "w-full bg-transparent border-b border-ink-950/20 py-3 outline-none focus:border-ink-950";

function FieldError({ errors }: { errors: unknown[] }) {
  if (errors.length === 0) return null;
  return <p className="text-sm text-red-700">{formFieldErrorMessage(errors[0])}</p>;
}

type Props = {
  data: GetCheckoutResponse;
  patchSettings: PatchCheckout;
  isPending: boolean;
  error: unknown;
  onAdvance: () => void;
};

export function ContactsStep({ data, patchSettings, isPending, error, onAdvance }: Props) {
  const isAuthenticated = useAuth(selectIsAuthenticated);
  const userId = useAuth((s) => s.userId);
  const { data: profile } = useUserProfile(isAuthenticated ? userId : null);

  if (isAuthenticated) {
    const email = profile?.user.contacts.find((c) => c.type === "email")?.value;
    const phone = profile?.user.contacts.find((c) => c.type === "phone")?.value;
    const name = [profile?.user.name.firstName, profile?.user.name.lastName]
      .filter(Boolean)
      .join(" ");

    return (
      <div className="space-y-6">
        <p className="text-stone-700 leading-relaxed">Checking out with your account.</p>
        <dl className="space-y-2 text-sm">
          <div className="flex items-baseline justify-between">
            <dt className="text-stone-500">Name</dt>
            <dd>{name || "—"}</dd>
          </div>
          <div className="flex items-baseline justify-between">
            <dt className="text-stone-500">Email</dt>
            <dd>{email ?? "—"}</dd>
          </div>
          <div className="flex items-baseline justify-between">
            <dt className="text-stone-500">Phone</dt>
            <dd>{phone ?? "—"}</dd>
          </div>
        </dl>
        {error != null && <p className="text-sm text-red-700">{apiErrorMessage(error)}</p>}
        <Button
          onClick={async () => {
            // Signed in — the bearer token already identifies the customer, so `guest` is
            // cleared explicitly rather than carried forward from any earlier guest attempt.
            await patchSettings({}, null);
            onAdvance();
          }}
          disabled={isPending}
          className="w-full"
        >
          {isPending ? "Saving…" : "Continue"}
        </Button>
      </div>
    );
  }

  const guest = data.guest;
  const form = useForm({
    defaultValues: {
      email: guest?.email ?? "",
      phone: guest?.phone ?? "",
      firstName: guest?.firstName ?? "",
      lastName: guest?.lastName ?? "",
      birthDate: guest?.birthDate ?? "",
    },
    validators: { onSubmit: checkoutContactsSchema },
    onSubmit: async ({ value }) => {
      try {
        await patchSettings({}, { ...value, phone: normalizeUsPhone(value.phone) });
        onAdvance();
      } catch {
        // surfaced below via `error`
      }
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
      className="space-y-6"
    >
      <p className="text-stone-700 leading-relaxed">Tell us where to reach you about this order.</p>
      <form.Field name="email" validators={{ onBlur: checkoutContactsSchema.shape.email }}>
        {(field) => (
          <div>
            <input
              type="email"
              placeholder="Email"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => {
                field.handleChange(e.target.value);
                field.setMeta((m) => ({ ...m, errorMap: {} }));
              }}
              className={inputClass}
            />
            <FieldError errors={field.state.meta.errors} />
          </div>
        )}
      </form.Field>
      <div className="grid grid-cols-2 gap-4">
        <form.Field name="firstName" validators={{ onBlur: checkoutContactsSchema.shape.firstName }}>
          {(field) => (
            <div>
              <input
                placeholder="First name"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => {
                  field.handleChange(e.target.value);
                  field.setMeta((m) => ({ ...m, errorMap: {} }));
                }}
                className={inputClass}
              />
              <FieldError errors={field.state.meta.errors} />
            </div>
          )}
        </form.Field>
        <form.Field name="lastName" validators={{ onBlur: checkoutContactsSchema.shape.lastName }}>
          {(field) => (
            <div>
              <input
                placeholder="Last name"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => {
                  field.handleChange(e.target.value);
                  field.setMeta((m) => ({ ...m, errorMap: {} }));
                }}
                className={inputClass}
              />
              <FieldError errors={field.state.meta.errors} />
            </div>
          )}
        </form.Field>
      </div>
      <form.Field name="birthDate" validators={{ onBlur: checkoutContactsSchema.shape.birthDate }}>
        {(field) => (
          <label className="block">
            <span className="text-sm uppercase tracking-[0.25em] text-stone-500">Date of birth</span>
            <input
              type="date"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => {
                field.handleChange(e.target.value);
                field.setMeta((m) => ({ ...m, errorMap: {} }));
              }}
              className={inputClass}
            />
            <FieldError errors={field.state.meta.errors} />
          </label>
        )}
      </form.Field>
      <form.Field name="phone" validators={{ onBlur: checkoutContactsSchema.shape.phone }}>
        {(field) => (
          <div>
            <input
              type="tel"
              inputMode="numeric"
              placeholder="Phone"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => {
                field.handleChange(e.target.value.replace(/\D/g, "").slice(0, 11));
                field.setMeta((m) => ({ ...m, errorMap: {} }));
              }}
              className={inputClass}
            />
            <FieldError errors={field.state.meta.errors} />
          </div>
        )}
      </form.Field>
      {error != null && <p className="text-sm text-red-700">{apiErrorMessage(error)}</p>}
      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "Saving…" : "Continue"}
      </Button>
      <p className="text-sm text-stone-500">
        Have an account?{" "}
        <Link
          to={`/demo/light/signin?returnTo=${encodeURIComponent("/demo/light/checkout")}`}
          className="text-ink-950 underline"
        >
          Sign in instead
        </Link>
      </p>
    </form>
  );
}
