import { Link, useLocation, useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { useCartDrawer } from "@core/store/cartDrawer";
import { useServerCartView } from "@core/api/cart/useServerCartView";
import { useSaleTypeSync } from "@core/api/cart/useCartActions";
import { AccountMenu } from "./AccountMenu";
import { MobileNav } from "./MobileNav";
import { cn } from "@core/lib/cn";

export function Header() {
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
        setSearchOpen(false);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Collapse the search bar when the URL changes and the input is empty.
  // If the user has typed something we keep it open so they can revise.
  useEffect(() => {
    if (!searchValue.trim()) {
      setSearchOpen(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!searchValue.trim()) return;
    navigate(`/demo/bold/products?q=${encodeURIComponent(searchValue.trim())}`);
    setSearchOpen(false);
  }

  return (
    <motion.header
      className={cn(
        "sticky top-0 z-40 text-bone-50 backdrop-blur-md backdrop-saturate-150 transition-[background,box-shadow] duration-500 border-b border-ink-700/60",
        scrolled
          ? "bg-ink-950/85"
          : "bg-ink-950/55",
      )}
    >
      <div className="container-max h-20 flex items-center justify-between gap-4 md:gap-8">
        <div className="flex items-center gap-4 md:gap-10">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
            className="md:hidden h-10 w-10 grid place-items-center -ml-2 rounded-full hover:bg-bone-50/10 transition"
          >
            <Menu className="h-5 w-5" strokeWidth={1.4} />
          </button>
          <Link
            to="/demo/bold"
            data-cursor="hover"
            className="font-display font-black italic text-2xl tracking-tight"
          >
            Sweed
            <span
              aria-hidden
              className="inline-block align-baseline bg-acid h-[0.36em] w-[0.36em] ml-[0.08em] translate-y-[0.04em]"
            />
            <span className="sr-only">.</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 lg:gap-7 text-mono text-sm">
            {([
              ["/demo/bold/products", "SHOP"],
              ["/demo/bold/promotions", "OFFERS"],
              ["/demo/bold/stores", "STORES"],
              ["/demo/bold/about", "STORY"],
              ["/demo/bold/blog", "JOURNAL"],
            ] as const).map(([to, label]) => (
              <Link
                key={to}
                to={to}
                data-cursor="hover"
                className="relative group hover:text-acid transition-colors"
              >
                {label}
                <span
                  aria-hidden
                  className="pointer-events-none absolute -bottom-1 left-0 h-px w-0 bg-acid transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:w-full"
                />
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ScopeToggle value={saleType} onChange={setSaleType} />
          <AccountMenu />
          <button
            type="button"
            aria-label="Search"
            onClick={() => setSearchOpen((v) => !v)}
            className="h-10 w-10 grid place-items-center rounded-full hover:bg-bone-50/10 transition"
            data-cursor="hover"
          >
            <Search className="h-4 w-4" strokeWidth={1.4} />
          </button>
          {/* On mobile, open /demo/bold/cart instead of the desktop drawer. */}
          <Link
            to="/demo/bold/cart"
            aria-label="Cart"
            className="md:hidden relative h-10 w-10 grid place-items-center rounded-full hover:bg-bone-50/10 transition"
            data-cursor="hover"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.4} />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 grid place-items-center bg-acid text-ink-950 text-mono text-[12px] font-bold">
                {cartCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            aria-label="Cart"
            onClick={openCart}
            className="hidden md:grid relative h-10 w-10 place-items-center rounded-full hover:bg-bone-50/10 transition"
            data-cursor="hover"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.4} />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 grid place-items-center bg-acid text-ink-950 text-mono text-[12px] font-bold">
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
          className="border-t border-ink-700 py-5 bg-ink-950"
        >
          <form onSubmit={submitSearch} className="container-max flex items-center gap-3 md:gap-4">
            <span className="text-mono text-sm text-acid shrink-0">▶</span>
            <input
              autoFocus
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="SEARCH THE MENU"
              className="flex-1 min-w-0 bg-transparent outline-none text-mono text-base text-bone-50 placeholder:text-stone-500"
            />
            {/* Clear-input affordance — only mounted when there's
                content to clear. */}
            {searchValue && (
              <button
                type="button"
                onClick={() => setSearchValue("")}
                aria-label="Clear search"
                data-cursor="hover"
                className="h-10 w-10 grid place-items-center border border-ink-700 hover:border-acid hover:text-acid text-bone-50 transition-colors shrink-0"
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            )}
            {/* Submit — icon on mobile, full label on tablet+. Kicks off
                the query without forcing the user to find the Enter
                key. */}
            <button
              type="submit"
              disabled={!searchValue.trim()}
              aria-label="Search"
              data-cursor="hover"
              className="inline-flex items-center gap-2 h-10 px-3 md:px-5 bg-acid text-ink-950 hover:bg-bone-50 transition-colors text-mono text-sm font-bold disabled:opacity-40 disabled:hover:bg-acid shrink-0"
            >
              <Search className="h-4 w-4 md:hidden" strokeWidth={1.8} />
              <span className="hidden md:inline tracking-[0.18em]">SEARCH</span>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="hidden md:inline text-mono text-sm text-stone-400 hover:text-acid shrink-0"
              data-cursor="hover"
            >
              CLOSE
            </button>
          </form>
        </motion.div>
      )}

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
    <div className="hidden md:inline-flex items-center bg-ink-800 border border-ink-700 p-[2px] mr-2">
      {(["Recreational", "Medical"] as const).map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          className={cn(
            "px-3 h-7 text-mono text-[12px] transition-colors duration-300",
            value === opt
              ? "bg-acid text-ink-950"
              : "text-bone-50/65 hover:text-bone-50",
          )}
          data-cursor="hover"
        >
          {opt === "Recreational" ? "Rec" : "Med"}
        </button>
      ))}
    </div>
  );
}
