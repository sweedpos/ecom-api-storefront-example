import { Link, useLocation, useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { useCartDrawer } from "@core/store/cartDrawer";
import { useServerCartView } from "@core/api/cart/useServerCartView";
import { useSaleTypeSync } from "@core/api/cart/useCartActions";
import { AccountMenu } from "./AccountMenu";
import { MegaMenu } from "./MegaMenu";
import { MobileNav } from "./MobileNav";
import { cn } from "@core/lib/cn";

export function Header() {
  const [megaOpen, setMegaOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { saleType, setSaleType } = useSaleTypeSync();
  const { count: cartCount } = useServerCartView();
  const openCart = useCartDrawer((s) => s.open);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMegaOpen(false);
        setSearchOpen(false);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Collapse the search bar and the mega-menu when the route changes,
  // unless the user has typed something they might want to revise.
  useEffect(() => {
    setMegaOpen(false);
    if (!searchValue.trim()) setSearchOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!searchValue.trim()) return;
    navigate(`/demo/light/products?q=${encodeURIComponent(searchValue.trim())}`);
    setSearchOpen(false);
  }

  return (
    <motion.header
      className={cn(
        "sticky top-0 z-40 text-ink-950 backdrop-blur-md backdrop-saturate-150 transition-[background,box-shadow] duration-500",
        scrolled
          ? "bg-bone-50/85 shadow-[0_1px_0_rgb(10_10_10/0.06)]"
          : "bg-bone-50/55",
      )}
      onMouseLeave={() => setMegaOpen(false)}
    >
      <div className="container-max h-20 flex items-center justify-between gap-4 md:gap-8">
        {/* Mobile keeps items-center for the burger; desktop switches to
            items-baseline so the italic Fraunces logo's baseline aligns
            with the uppercase Inter nav links beside it. */}
        <div className="flex items-center md:items-baseline gap-4 md:gap-10">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
            className="md:hidden h-10 w-10 grid place-items-center -ml-2 rounded-full hover:bg-ink-950/5 transition"
          >
            <Menu className="h-5 w-5" strokeWidth={1.4} />
          </button>
          <Link
            to="/demo/light"
            data-cursor="hover"
            className="font-display text-2xl tracking-tight italic leading-none"
          >
            Sweed
          </Link>
          <nav className="hidden md:flex items-baseline gap-8 text-base uppercase tracking-[0.25em]">
            <Link
              to="/demo/light/products"
              data-cursor="hover"
              onMouseEnter={() => setMegaOpen(true)}
              className={cn(
                "py-2 uppercase tracking-[0.25em] transition-colors duration-300",
                megaOpen ? "text-emerald-deep" : "hover:text-emerald-deep",
              )}
            >
              Shop
            </Link>
            <Link
              to="/demo/light/promotions"
              className="hover:text-emerald-deep transition-colors"
              onMouseEnter={() => setMegaOpen(false)}
            >
              Offers
            </Link>
            <Link
              to="/demo/light/stores"
              className="hover:text-emerald-deep transition-colors"
              onMouseEnter={() => setMegaOpen(false)}
            >
              Stores
            </Link>
            <Link
              to="/demo/light/about"
              className="hover:text-emerald-deep transition-colors"
              onMouseEnter={() => setMegaOpen(false)}
            >
              Story
            </Link>
            <Link
              to="/demo/light/blog"
              className="hover:text-emerald-deep transition-colors"
              onMouseEnter={() => setMegaOpen(false)}
            >
              Journal
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ScopeToggle value={saleType} onChange={setSaleType} />
          <AccountMenu />
          <button
            type="button"
            aria-label="Search"
            onClick={() => setSearchOpen((v) => !v)}
            className="h-10 w-10 grid place-items-center rounded-full hover:bg-ink-950/5 transition"
            data-cursor="hover"
          >
            <Search className="h-4 w-4" strokeWidth={1.4} />
          </button>
          {/* Mobile: a tap on the cart icon jumps straight to the dedicated
              /cart page — the drawer is a redundant intermediate step on small
              viewports. Desktop keeps the drawer for fast preview/edit. */}
          <Link
            to="/demo/light/cart"
            aria-label="Cart"
            className="md:hidden relative h-10 w-10 grid place-items-center rounded-full hover:bg-ink-950/5 transition"
            data-cursor="hover"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.4} />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-emerald-deep text-bone-50 text-sm font-medium">
                {cartCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            aria-label="Cart"
            onClick={openCart}
            className="hidden md:grid relative h-10 w-10 place-items-center rounded-full hover:bg-ink-950/5 transition"
            data-cursor="hover"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.4} />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-emerald-deep text-bone-50 text-sm font-medium">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {searchOpen && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="container-max border-t border-ink-950/10 py-6 bg-bone-50"
        >
          <form onSubmit={submitSearch} className="flex items-center gap-3 md:gap-4">
            <Search className="h-5 w-5 text-stone-500 shrink-0" strokeWidth={1.4} />
            <input
              autoFocus
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search the catalog…"
              className="flex-1 min-w-0 bg-transparent outline-none font-display text-2xl md:text-3xl placeholder:text-stone-400"
            />
            {/* Clear button — only present while the input has content.
                Stops short-circuiting form submit by using type="button". */}
            {searchValue && (
              <button
                type="button"
                onClick={() => setSearchValue("")}
                aria-label="Clear search"
                data-cursor="hover"
                className="h-10 w-10 grid place-items-center rounded-full text-stone-500 hover:bg-ink-950/5 hover:text-ink-950 transition-colors shrink-0"
              >
                <X className="h-4 w-4" strokeWidth={1.4} />
              </button>
            )}
            {/* Search submit — icon-only on mobile, label on tablet+.
                Single source of truth for "kick off the query" so the
                form is operable without an Enter keypress. */}
            <button
              type="submit"
              disabled={!searchValue.trim()}
              aria-label="Search"
              data-cursor="hover"
              className="inline-flex items-center gap-2 h-10 px-3 md:px-5 rounded-full bg-ink-950 text-bone-50 hover:bg-emerald-deep transition-colors disabled:opacity-40 disabled:hover:bg-ink-950 shrink-0"
            >
              <Search className="h-4 w-4 md:hidden" strokeWidth={1.6} />
              <span className="hidden md:inline text-sm uppercase tracking-[0.25em]">
                Search
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="hidden md:inline text-base uppercase tracking-[0.25em] text-stone-500 hover:text-ink-950 shrink-0"
              data-cursor="hover"
            >
              Close
            </button>
          </form>
        </motion.div>
      )}

      <MegaMenu open={megaOpen} onClose={() => setMegaOpen(false)} />
      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </motion.header>
  );
}

function ScopeToggle({
  value,
  onChange,
}: {
  value: "Recreational" | "Medical";
  onChange: (s: "Recreational" | "Medical") => void;
}) {
  return (
    <div className="hidden md:inline-flex items-center bg-ink-950/5 rounded-full p-1 mr-2">
      {(["Recreational", "Medical"] as const).map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          className={cn(
            "px-3 h-7 rounded-full text-sm uppercase tracking-[0.2em] transition-colors duration-300",
            value === opt
              ? "bg-ink-950 text-bone-50"
              : "text-ink-950/70 hover:text-ink-950",
          )}
          data-cursor="hover"
        >
          {opt === "Recreational" ? "Rec" : "Med"}
        </button>
      ))}
    </div>
  );
}
