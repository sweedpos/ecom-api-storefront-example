import { Link, useNavigate } from "react-router";
import { useAuth, selectIsAuthenticated } from "@core/store/auth";
import { useUserProfile, useUserSettings } from "@core/api/users/queries";
import type { UserContact, UserNotification, UserNotificationMethod } from "@core/api/users/models";
import { useLogout } from "@core/api/useLogout";
import { Button } from "@restrained/components/ui/Button";

const VERIFICATION_LABEL: Record<UserContact["verificationStatus"], string> = {
  verified: "Verified",
  unverified: "Unverified",
  unnecessary: "Not required",
};

const NOTIFICATION_METHOD_LABEL: Record<UserNotificationMethod, string> = {
  email: "Email",
  sms: "SMS",
  push: "Push",
};

function formatBirthDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function NotificationRow({ notification }: { notification: UserNotification }) {
  return (
    <div className="flex items-baseline justify-between text-sm">
      <span className="text-stone-500">{NOTIFICATION_METHOD_LABEL[notification.method]}</span>
      <span>{notification.enabled ? "On" : "Off"}</span>
    </div>
  );
}

export default function AccountPage() {
  const isAuthenticated = useAuth(selectIsAuthenticated);
  const userId = useAuth((s) => s.userId);
  const navigate = useNavigate();
  const logout = useLogout();
  const { data: profile } = useUserProfile(isAuthenticated ? userId : null);
  const { data: settingsData } = useUserSettings(isAuthenticated ? userId : null);

  const user = profile?.user;
  const name = [user?.name.firstName, user?.name.lastName].filter(Boolean).join(" ");
  const notifications = settingsData?.settings.notifications;

  function handleSignOut() {
    logout();
    navigate("/demo/light", { replace: true });
  }

  return (
    <section className="container-max py-20 md:py-28 max-w-md">
      <p className="text-sm uppercase tracking-[0.3em] text-stone-500">Account</p>
      <h1 className="font-display text-5xl mt-4 leading-[0.95]">Your account</h1>

      {!isAuthenticated ? (
        <div className="mt-12 space-y-6">
          <p className="text-stone-700 leading-relaxed">
            You're not signed in.
          </p>
          <Link
            to="/demo/light/signin"
            className="inline-block text-base uppercase tracking-[0.25em] text-ink-950 hover:text-emerald-deep"
            data-cursor="hover"
          >
            Sign in →
          </Link>
        </div>
      ) : (
        <div className="mt-12 space-y-8">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-stone-500">Name</p>
            <p className="mt-2 text-lg">{name || "—"}</p>
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-stone-500">Login</p>
            <p className="mt-2 text-lg">{user?.login.value ?? "—"}</p>
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-stone-500">Contacts</p>
            <div className="mt-2 space-y-1">
              {user?.contacts.length ? (
                user.contacts.map((c, i) => (
                  <div key={i} className="flex items-baseline justify-between text-sm">
                    <span>{c.value}</span>
                    <span className="text-stone-500">{VERIFICATION_LABEL[c.verificationStatus]}</span>
                  </div>
                ))
              ) : (
                <p className="text-lg">—</p>
              )}
            </div>
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-stone-500">Date of birth</p>
            <p className="mt-2 text-lg">{user?.birthDate ? formatBirthDate(user.birthDate) : "—"}</p>
          </div>
          {notifications && (
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-stone-500">Notifications</p>
              <div className="mt-2 space-y-3">
                <div className="space-y-1">
                  <p className="text-sm uppercase tracking-[0.2em] text-stone-500">Promotions</p>
                  {notifications.promotions.map((n) => (
                    <NotificationRow key={n.method} notification={n} />
                  ))}
                </div>
                <div className="space-y-1">
                  <p className="text-sm uppercase tracking-[0.2em] text-stone-500">Transactions</p>
                  {notifications.transactions.map((n) => (
                    <NotificationRow key={n.method} notification={n} />
                  ))}
                </div>
              </div>
            </div>
          )}
          <p className="text-sm text-stone-500">
            These account details are read-only in this demo.
          </p>
          <Link
            to="/demo/light/orders"
            className="inline-block text-base uppercase tracking-[0.25em] text-ink-950 hover:text-emerald-deep"
            data-cursor="hover"
          >
            View orders →
          </Link>
          <Button variant="secondary" onClick={handleSignOut}>
            Sign out
          </Button>
        </div>
      )}
    </section>
  );
}
