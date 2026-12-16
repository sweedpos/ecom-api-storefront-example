import { Link, useLocation } from "react-router";
import { useEffect } from "react";
import { X, ArrowUpRight, Plus } from "lucide-react";
import { Drawer } from "@bold/components/ui/Drawer";
import { useServerCartView } from "@core/api/cart/useServerCartView";
import { useCartDrawer } from "@core/store/cartDrawer";
import { CartLine } from "./CartLine";
import { formatMoney } from "@core/lib/format";

export function CartDrawer() {
  const isOpen = useCartDrawer((s) => s.isOpen);
  const close = useCartDrawer((s) => s.close);
  const location = useLocation();
  const onCartPage = location.pathname === "/demo/bold/cart";
  useEffect(() => {
    if (onCartPage && isOpen) close();
  }, [onCartPage, isOpen, close]);
  const { items, subtotal, currency, count } = useServerCartView();

  return (
    <Drawer open={isOpen && !onCartPage} onClose={close} ariaLabel="Cart" width="500px">
      <header className="px-7 pt-7 pb-5 flex items-start justify-between border-b border-ink-700">
        <div>
          <p className="text-mono text-[12px] text-acid">▶ THE BAG</p>
          <p className="font-display font-black uppercase italic tracking-[-0.02em] text-4xl mt-2 text-bone-50">
            {String(count).padStart(2, "0")}
            <span className="text-stone-500"> ITEM{count === 1 ? "" : "S"}</span>
          </p>
        </div>
        <button
          onClick={close}
          aria-label="Close"
          className="h-10 w-10 grid place-items-center border border-ink-700 hover:border-acid hover:text-acid transition-colors"
          data-cursor="hover"
        >
          <X className="h-4 w-4" strokeWidth={1.6} />
        </button>
      </header>

      {items.length === 0 ? (
        <div className="flex-1 grid place-items-center px-7 text-center">
          <div className="max-w-xs space-y-6">
            <p className="text-mono text-[12px] text-scarlet">▼ EMPTY</p>
            <p className="font-display font-black italic uppercase tracking-[-0.02em] text-4xl leading-[0.95] text-bone-50">
              Nothing<br />
              <span className="text-acid">in here</span>
            </p>
            <p className="text-mono text-[12px] text-stone-400 uppercase">
              Pick something off the menu.
            </p>
            <Link
              to="/demo/bold/products"
              onClick={close}
              data-cursor="hover"
              className="group inline-flex items-center justify-center gap-3 h-14 px-7 bg-acid text-ink-950 hover:bg-bone-50 transition-colors text-mono text-sm w-full whitespace-nowrap"
            >
              {/*
                Plain spans (no kinetic-spaced) here — the hover letter-
                spacing expansion was wide enough to push "THE MENU" onto
                a second line inside a w-full 320px button. The brand
                voice still reads on the static state.
              */}
              <span className="tracking-[0.35em]">SHOP THE MENU</span>
              <ArrowUpRight
                className="h-4 w-4 group-hover:rotate-45 transition-transform duration-500 shrink-0"
                strokeWidth={2}
              />
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto px-7 py-2 [scrollbar-width:thin]">
            {items.map((it) => (
              <CartLine key={it.purchaseKey} item={it} compact />
            ))}
          </div>
          <footer className="px-7 py-6 border-t border-ink-700 space-y-5">
            <dl className="space-y-2 text-mono text-sm">
              <div className="flex items-baseline justify-between border-b border-ink-700 pb-2">
                <dt className="text-stone-400">SUBTOTAL</dt>
                <dd className="text-bone-50 tabular-nums">
                  {formatMoney(subtotal, currency)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between">
                <dt className="text-acid">TOTAL</dt>
                <dd className="font-display font-black tabular-nums text-3xl text-bone-50">
                  {formatMoney(subtotal, currency)}
                </dd>
              </div>
            </dl>
            <Link
              to="/demo/bold/cart"
              onClick={close}
              data-cursor="hover"
              className="group flex items-center justify-between gap-3 h-14 px-6 bg-acid text-ink-950 hover:bg-bone-50 transition-colors text-mono text-sm"
            >
              <span className="kinetic-spaced">CHECK OUT</span>
              <Plus
                className="h-4 w-4 group-hover:rotate-90 transition-transform duration-500"
                strokeWidth={2}
              />
            </Link>
            <Link
              to="/demo/bold/products"
              onClick={close}
              className="block text-center text-mono text-[12px] text-stone-400 hover:text-acid transition-colors uppercase"
            >
              ← KEEP BROWSING
            </Link>
          </footer>
        </>
      )}
    </Drawer>
  );
}
