import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useForm } from "@tanstack/react-form";
import { useAuth, selectIsAuthenticated } from "@core/store/auth";
import { useSendOtp, useSignIn, useCreateUser } from "@core/api/users/mutations";
import {
  emailStepSchema,
  otpStepSchema,
  registerStepSchema,
  formFieldErrorMessage,
  normalizeUsPhone,
} from "@core/api/users/validation";
import { apiErrorMessage } from "@core/api/client";
import { sanitizeReturnTo } from "@core/lib/returnTo";
import { Button } from "@restrained/components/ui/Button";

type Step = { kind: "email" } | { kind: "otp"; email: string } | { kind: "register" };

const inputClass =
  "w-full bg-transparent border-b border-ink-950/20 py-3 outline-none focus:border-ink-950";

function FieldError({ errors }: { errors: unknown[] }) {
  if (errors.length === 0) return null;
  return <p className="text-sm text-red-700">{formFieldErrorMessage(errors[0])}</p>;
}

export default function SignInPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = sanitizeReturnTo(searchParams.get("returnTo"), "/demo/light");
  const isAuthenticated = useAuth(selectIsAuthenticated);
  // A registration token from a prior visit (e.g. the user reloaded mid-signup) means the
  // email step is already done — resuming there would re-verify an already-verified email
  // and the API rejects it ("Email is already verified for the registration"). Jump straight
  // to the step that token actually authorizes instead.
  const [step, setStep] = useState<Step>(() =>
    useAuth.getState().token?.tokenType === "registration" ? { kind: "register" } : { kind: "email" },
  );

  // Already signed in — nothing to do here.
  useEffect(() => {
    if (isAuthenticated) navigate(returnTo, { replace: true });
  }, [isAuthenticated, navigate, returnTo]);

  return (
    <section className="container-max py-20 md:py-28 max-w-md">
      <p className="text-sm uppercase tracking-[0.3em] text-stone-500">Account</p>
      <h1 className="font-display text-5xl mt-4 leading-[0.95]">
        {step.kind === "register" ? "Almost there" : "Sign in"}
      </h1>

      <div className="mt-12">
        {step.kind === "email" && (
          <EmailStep onSent={(email) => setStep({ kind: "otp", email })} />
        )}
        {step.kind === "otp" && (
          <OtpStep
            email={step.email}
            onNewAccount={() => setStep({ kind: "register" })}
            onSignedIn={() => navigate(returnTo, { replace: true })}
          />
        )}
        {step.kind === "register" && (
          <RegisterStep onCreated={() => navigate(returnTo, { replace: true })} />
        )}
      </div>
    </section>
  );
}

function EmailStep({ onSent }: { onSent: (email: string) => void }) {
  const sendOtp = useSendOtp();
  const form = useForm({
    defaultValues: { email: "" },
    validators: { onBlur: emailStepSchema, onSubmit: emailStepSchema },
    onSubmit: async ({ value }) => {
      try {
        await sendOtp.mutateAsync({
          contact: { type: "email", value: value.email },
          purpose: "authorization",
        });
        onSent(value.email);
      } catch {
        // surfaced below via sendOtp.isError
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
      <p className="text-stone-700 leading-relaxed">
        Enter your email and we'll send you a one-time code — no password needed.
      </p>
      <form.Field name="email">
        {(field) => (
          <>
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
          </>
        )}
      </form.Field>
      {sendOtp.isError && (
        <p className="text-sm text-red-700">{apiErrorMessage(sendOtp.error)}</p>
      )}
      <Button type="submit" disabled={sendOtp.isPending} className="w-full">
        {sendOtp.isPending ? "Sending…" : "Send code"}
      </Button>
    </form>
  );
}

function OtpStep({
  email,
  onNewAccount,
  onSignedIn,
}: {
  email: string;
  onNewAccount: () => void;
  onSignedIn: () => void;
}) {
  const signIn = useSignIn();
  const form = useForm({
    defaultValues: { code: "" },
    validators: { onBlur: otpStepSchema, onSubmit: otpStepSchema },
    onSubmit: async ({ value }) => {
      try {
        const data = await signIn.mutateAsync({
          login: { type: "email", value: email },
          password: { type: "otp", value: value.code },
        });
        if (data.token.tokenType === "auth") onSignedIn();
        else onNewAccount();
      } catch {
        // surfaced below via signIn.isError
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
      <p className="text-stone-700 leading-relaxed">
        Enter the code we sent to <span className="text-ink-950">{email}</span>.
      </p>
      <form.Field name="code">
        {(field) => (
          <>
            <input
              type="text"
              inputMode="numeric"
              placeholder="Code"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => {
                field.handleChange(e.target.value);
                field.setMeta((m) => ({ ...m, errorMap: {} }));
              }}
              className={inputClass}
            />
            <FieldError errors={field.state.meta.errors} />
          </>
        )}
      </form.Field>
      {signIn.isError && (
        <p className="text-sm text-red-700">{apiErrorMessage(signIn.error)}</p>
      )}
      {/* Not gated on `canSubmit`: validators only run onBlur/onSubmit (not onChange), so a
          stale error can leave canSubmit false with no onChange to clear it — and a disabled
          button can't be clicked to trigger the blur that would. The onSubmit validator below
          already blocks the actual mutation and (re-)populates field errors when invalid. */}
      <Button type="submit" disabled={signIn.isPending} className="w-full">
        {signIn.isPending ? "Verifying…" : "Continue"}
      </Button>
    </form>
  );
}

function RegisterStep({ onCreated }: { onCreated: () => void }) {
  const [phoneCodeSent, setPhoneCodeSent] = useState(false);
  // Distinct from field-level validation: a filled-in phone number that's never been verified
  // passes registerStepSchema fine (it only checks non-empty), so without this the form would
  // submit to the API for something already known to be incomplete. Checked locally in onSubmit
  // rather than in the schema, since phoneCode's own field only exists in the DOM once
  // phoneCodeSent is true — a schema error on it would have nowhere to render otherwise.
  const [triedWithoutPhoneVerified, setTriedWithoutPhoneVerified] = useState(false);
  // Resend cooldown: `SendUserOtpResponse.expiresAt` is documented as "a resend gate, not the
  // code's own lifetime" — it's the earliest the user can ask for a new code, not when the
  // current one stops working. Ticks every second only while a cooldown is actually pending.
  const [resendAvailableAt, setResendAvailableAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!resendAvailableAt) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [resendAvailableAt]);
  const cooldownSeconds = resendAvailableAt
    ? Math.max(0, Math.ceil((resendAvailableAt - now) / 1000))
    : 0;
  const sendOtp = useSendOtp();
  const createUser = useCreateUser();

  const form = useForm({
    defaultValues: {
      firstName: "",
      lastName: "",
      birthDate: "",
      medicalId: "",
      phone: "",
      phoneCode: "",
    },
    // `onBlur` is deliberately NOT set here at the form level — a form-level validator runs
    // against the whole object on every field's blur, which would flag every other untouched
    // field the moment you leave the first one. Each field below gets its own onBlur validator
    // instead (registerStepSchema.shape.<field>), scoped to just itself.
    validators: { onSubmit: registerStepSchema },
    onSubmit: async ({ value }) => {
      if (!phoneCodeSent) {
        setTriedWithoutPhoneVerified(true);
        return;
      }
      try {
        await createUser.mutateAsync({
          firstName: value.firstName,
          lastName: value.lastName,
          birthDate: value.birthDate,
          medicalId: value.medicalId || undefined,
          phone: {
            value: normalizeUsPhone(value.phone),
            otp: value.phoneCode ? { value: value.phoneCode } : undefined,
          },
        });
        onCreated();
      } catch {
        // surfaced below via createUser.isError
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
      <p className="text-stone-700 leading-relaxed">
        No account yet for that email — tell us a bit about you to finish signing up.
      </p>
      <div className="grid grid-cols-2 gap-4">
        <form.Field name="firstName" validators={{ onBlur: registerStepSchema.shape.firstName }}>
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
        <form.Field name="lastName" validators={{ onBlur: registerStepSchema.shape.lastName }}>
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
      <form.Field name="birthDate" validators={{ onBlur: registerStepSchema.shape.birthDate }}>
        {(field) => (
          <label className="block">
            <span className="text-sm uppercase tracking-[0.25em] text-stone-500">
              Date of birth
            </span>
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
      <form.Field name="medicalId">
        {(field) => (
          <input
            placeholder="Medical ID (optional)"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => {
                field.handleChange(e.target.value);
                field.setMeta((m) => ({ ...m, errorMap: {} }));
              }}
            className={inputClass}
          />
        )}
      </form.Field>
      <div className="space-y-3">
        <form.Field name="phone" validators={{ onBlur: registerStepSchema.shape.phone }}>
          {(field) => (
            <div className="flex gap-3 items-end">
              <div className="flex-1">
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder="Phone"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => {
                    // Strip anything but digits as they type — not a validation message,
                    // non-numeric characters just never make it into the field's value.
                    // Capped at 11 (a bare 10-digit US number, or 11 with a leading `1`
                    // country code) — matches registerStepSchema.shape.phone.
                    field.handleChange(e.target.value.replace(/\D/g, "").slice(0, 11));
                    field.setMeta((m) => ({ ...m, errorMap: {} }));
                    setPhoneCodeSent(false);
                  }}
                  className={inputClass}
                />
                <FieldError errors={field.state.meta.errors} />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!registerStepSchema.shape.phone.safeParse(field.state.value).success) return;
                  sendOtp.mutate(
                    {
                      contact: { type: "phone", value: normalizeUsPhone(field.state.value) },
                      purpose: "phoneNumberVerification",
                    },
                    {
                      onSuccess: (data) => {
                        setPhoneCodeSent(true);
                        setResendAvailableAt(new Date(data.expiresAt).getTime());
                      },
                    },
                  );
                }}
                disabled={
                  !registerStepSchema.shape.phone.safeParse(field.state.value).success ||
                  sendOtp.isPending ||
                  cooldownSeconds > 0
                }
                className="text-sm uppercase tracking-[0.2em] text-stone-500 hover:text-ink-950 disabled:opacity-40 whitespace-nowrap pb-3"
                data-cursor="hover"
              >
                {sendOtp.isPending
                  ? "Sending…"
                  : cooldownSeconds > 0
                    ? `Resend in ${cooldownSeconds}s`
                    : phoneCodeSent
                      ? "Resend"
                      : "Send code"}
              </button>
            </div>
          )}
        </form.Field>
        {sendOtp.isError && (
          <p className="text-sm text-red-700">{apiErrorMessage(sendOtp.error)}</p>
        )}
        {phoneCodeSent && (
          <form.Field name="phoneCode">
            {(field) => (
              <input
                type="text"
                inputMode="numeric"
                placeholder="Phone verification code"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => {
                field.handleChange(e.target.value);
                field.setMeta((m) => ({ ...m, errorMap: {} }));
              }}
                className={inputClass}
              />
            )}
          </form.Field>
        )}
      </div>
      {createUser.isError && (
        <p className="text-sm text-red-700">{apiErrorMessage(createUser.error)}</p>
      )}
      {/* Not gated on `!phoneCodeSent` either, same reasoning as the other steps: submitting
          without a verified phone hits the API's own "phone otp required"-shaped error, shown
          above via apiErrorMessage — consistent with letting real errors surface on submit
          rather than preemptively disabling. */}
      <Button type="submit" disabled={createUser.isPending} className="w-full">
        {createUser.isPending ? "Creating account…" : "Create account"}
      </Button>
      {!phoneCodeSent && (
        <p className={`text-sm ${triedWithoutPhoneVerified ? "text-red-700" : "text-stone-500"}`}>
          Verify your phone number above to finish creating your account.
        </p>
      )}
    </form>
  );
}
