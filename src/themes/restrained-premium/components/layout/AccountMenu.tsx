import { Link, useNavigate } from "react-router";
import { useEffect, useRef, useState } from "react";
import { User } from "lucide-react";
import { useAuth, selectIsAuthenticated } from "@core/store/auth";
import { useLogout } from "@core/api/useLogout";

/**
 * Signed-out state stays a plain link (nothing to open a menu for). Signed-in gets the
 * Account / Orders / Sign out menu.
 */
export function AccountMenu() {
  const isAuthenticated = useAuth(selectIsAuthenticated);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const logout = useLogout();

  useEffect(() => {
    if (!open) return;
    function onClickOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  if (!isAuthenticated) {
    return (
      <Link
        to="/demo/light/signin"
        aria-label="Sign in"
        className="h-10 w-10 grid place-items-center rounded-full hover:bg-ink-950/5 transition"
        data-cursor="hover"
      >
        <User className="h-4 w-4" strokeWidth={1.4} />
      </Link>
    );
  }

  function handleSignOut() {
    setOpen(false);
    logout();
    navigate("/demo/light", { replace: true });
  }

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="h-10 w-10 grid place-items-center rounded-full hover:bg-ink-950/5 transition"
        data-cursor="hover"
      >
        <User className="h-4 w-4" strokeWidth={1.4} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-12 w-44 bg-bone-50 border border-ink-950/10 shadow-soft py-2 z-50"
        >
          <Link
            to="/demo/light/account"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="block px-4 py-2 text-sm uppercase tracking-[0.2em] hover:bg-ink-950/5"
            data-cursor="hover"
          >
            Account
          </Link>
          <Link
            to="/demo/light/orders"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="block px-4 py-2 text-sm uppercase tracking-[0.2em] hover:bg-ink-950/5"
            data-cursor="hover"
          >
            Orders
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            className="block w-full text-left px-4 py-2 text-sm uppercase tracking-[0.2em] hover:bg-ink-950/5"
            data-cursor="hover"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
