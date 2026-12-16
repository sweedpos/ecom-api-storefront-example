import { Link, useLocation } from "react-router";
import { useEffect } from "react";
import { X } from "lucide-react";
import { Drawer } from "@restrained/components/ui/Drawer";
import { Button } from "@restrained/components/ui/Button";
import { useServerCartView } from "@core/api/cart/useServerCartView";
import { useCartDrawer } from "@core/store/cartDrawer";
import { CartLine } from "./CartLine";
import { formatMoney } from "@core/lib/format";

export function CartDrawer() {
  const isOpen = useCartDrawer((s) => s.isOpen);
  const close = useCartDrawer((s) => s.close);
  const location = useLocation();
  // Close the drawer when “View bag” opens /demo/light/cart.
  const onCartPage = location.pathname === "/demo/light/cart";
  useEffect(() => {
    if (onCartPage && isOpen) close();
  }, [onCartPage, isOpen, close]);

  const { items, subtotal, currency, count } = useServerCartView();

  return (
    <Drawer open={isOpen && !onCartPage} onClose={close} ariaLabel="Cart" width="480px">
      <header className="px-8 pt-8 pb-6 flex items-center justify-between border-b border-ink-950/10">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
            Your bag
          </p>
          <p className="font-display text-3xl mt-1">
            {count} item{count === 1 ? "" : "s"}
          </p>
        </div>
        <button
          onClick={close}
          aria-label="Close"
          className="h-10 w-10 grid place-items-center rounded-full hover:bg-ink-950/5"
          data-cursor="hover"
        >
          <X className="h-5 w-5" strokeWidth={1.4} />
        </button>
      </header>

      {items.length === 0 ? (
        <div className="flex-1 grid place-items-center px-8 text-center">
          <div>
            <p className="font-display text-2xl">Your bag is empty.</p>
            <p className="text-stone-600 mt-3">
              Add a few considered things to get started.
            </p>
            <Button
              as="link"
              to="/demo/light/products"
              onClick={close}
              variant="primary"
              size="md"
              className="mt-8"
            >
              Browse the catalog
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto px-8 py-2">
            {items.map((it) => (
              <CartLine key={it.purchaseKey} item={it} compact />
            ))}
          </div>
          <footer className="px-8 py-6 border-t border-ink-950/10 space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm uppercase tracking-[0.3em] text-stone-500">
                Subtotal
              </span>
              <span className="font-display text-2xl">
                {formatMoney(subtotal, currency)}
              </span>
            </div>
            <div className="flex flex-col gap-2">
              <Button
                as="link"
                to="/demo/light/cart"
                onClick={close}
                variant="primary"
                size="md"
              >
                View bag
              </Button>
              <Link
                to="/demo/light/products"
                onClick={close}
                className="text-center text-base uppercase tracking-[0.25em] text-stone-500 hover:text-ink-950"
              >
                Continue browsing
              </Link>
            </div>
          </footer>
        </>
      )}
    </Drawer>
  );
}
