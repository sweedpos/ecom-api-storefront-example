import { useForm } from "@tanstack/react-form";
import { Link } from "react-router";
import { useAuth, selectIsAuthenticated } from "@core/store/auth";
import { useUserProfile } from "@core/api/users/queries";
import { checkoutContactsSchema } from "@core/api/checkout/validation";
import { formFieldErrorMessage, normalizeUsPhone } from "@core/api/users/validation";
import { apiErrorMessage } from "@core/api/client";
import type { GetCheckoutResponse } from "@core/api/checkout/models";
import type { PatchCheckout } from "@core/api/checkout/helpers";
import { Button } from "@bold/components/ui/Button";

const inputClass =
  "w-full bg-transparent border-b border-bone-50/20 py-3 outline-none focus:border-acid text-bone-50 placeholder:text-stone-500 text-mono text-sm";

function FieldError({ errors }: { errors: unknown[] }) {
  if (errors.length === 0) return null;
  return <p className="text-sm text-scarlet">{formFieldErrorMessage(errors[0])}</p>;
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
        <p className="text-bone-50/80 leading-relaxed">Checking out with your account.</p>
        <dl className="space-y-2 text-sm">
          <div className="flex items-baseline justify-between">
            <dt className="text-stone-400">Name</dt>
            <dd className="text-bone-50">{name || "—"}</dd>
          </div>
          <div className="flex items-baseline justify-between">
            <dt className="text-stone-400">Email</dt>
            <dd className="text-bone-50">{email ?? "—"}</dd>
          </div>
          <div className="flex items-baseline justify-between">
            <dt className="text-stone-400">Phone</dt>
            <dd className="text-bone-50">{phone ?? "—"}</dd>
          </div>
        </dl>
        {error != null && <p className="text-sm text-scarlet">{apiErrorMessage(error)}</p>}
        <Button
          onClick={async () => {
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
      <p className="text-bone-50/80 leading-relaxed">Tell us where to reach you about this order.</p>
      <form.Field name="email" validators={{ onBlur: checkoutContactsSchema.shape.email }}>
        {(field) => (
          <div>
            <input
              type="email"
              placeholder="EMAIL"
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
                placeholder="FIRST NAME"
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
                placeholder="LAST NAME"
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
            <span className="text-mono text-sm text-stone-500">DATE OF BIRTH</span>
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
              placeholder="PHONE"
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
      {error != null && <p className="text-sm text-scarlet">{apiErrorMessage(error)}</p>}
      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "Saving…" : "Continue"}
      </Button>
      <p className="text-sm text-stone-400">
        Have an account?{" "}
        <Link
          to={`/demo/bold/signin?returnTo=${encodeURIComponent("/demo/bold/checkout")}`}
          className="text-acid underline"
        >
          Sign in instead
        </Link>
      </p>
    </form>
  );
}
