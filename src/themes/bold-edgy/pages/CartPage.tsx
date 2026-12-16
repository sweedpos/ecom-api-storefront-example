import { Link, useNavigate } from "react-router";
import { useState } from "react";
import { useServerCartView } from "@core/api/cart/useServerCartView";
import { useAuth, selectIsAuthenticated } from "@core/store/auth";
import { CartLine } from "@bold/components/cart/CartLine";
import { Button } from "@bold/components/ui/Button";
import { ProductCarousel } from "@bold/components/sections/ProductCarousel";
import { formatMoney } from "@core/lib/format";

const UNAVAILABLE_REASON_COPY: Record<string, string> = {
  unknown: "Checkout isn't available for this bag right now.",
  limits: "One or more items exceed a purchase limit.",
  saleTypeMismatch: "An item in your bag doesn't match the current sale type.",
  exclusiveAccessRequired: "An item in your bag requires exclusive access.",
  outOfStock: "An item in your bag is out of stock.",
};

export default function CartPage() {
  const navigate = useNavigate();
  const { items, count, subtotal, savings, currency, checkoutAvailability, cartId, isPending: cartLoading } =
    useServerCartView();
  const isAuthenticated = useAuth(selectIsAuthenticated);
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  function applyPromo() {
    if (!promoCode.trim()) return;
    setPromoApplied(true);
  }

  const blockedReason =
    checkoutAvailability?.reasons?.[0] &&
    (UNAVAILABLE_REASON_COPY[checkoutAvailability.reasons[0]] ??
      UNAVAILABLE_REASON_COPY.unknown);

  // A missing ID means an empty guest cart, but can also mean a signed-in cart
  // is still being resolved. Only check isPending when the cart query is enabled.
  if ((cartId && cartLoading) || (isAuthenticated && !cartId)) {
    return (
      <section className="container-max grid place-items-center text-center py-24 md:py-32 text-stone-400">
        Loading your bag…
      </section>
    );
  }

  if (!cartId || items.length === 0) {
    return (
      <>
        <section className="container-max grid place-items-center text-center py-24 md:py-32">
          <div>
            <p className="text-mono text-[12px] uppercase tracking-[0.3em] text-acid">
              ▶ YOUR BAG
            </p>
            <p className="font-display font-black italic uppercase text-7xl md:text-8xl mt-4 tracking-[-0.02em]">Empty</p>
            <p className="text-bone-50/70 mt-6 max-w-sm mx-auto">
              Nothing in your bag yet. The catalog is a good place to start.
            </p>
            <Button as="link" to="/demo/bold/products" variant="primary" size="lg" className="mt-10">
              Browse the catalog
            </Button>
          </div>
        </section>
        <ProductCarousel
          rule="bestSellers"
          title="Start with the bestsellers"
          eyebrow="▶ ON THE SHELF"
          viewAllHref="/demo/bold/products?sort=popularityDesc"
          pageSize={8}
        />
      </>
    );
  }

  return (
    <section className="container-max py-20">
      <div className="flex items-baseline justify-between mb-6">
        <h1 className="font-display text-5xl md:text-6xl">Your bag</h1>
        <p className="text-stone-600">{count} item{count === 1 ? "" : "s"}</p>
      </div>

      <Link
        to="/demo/bold/products"
        className="inline-block mb-10 text-mono text-[12px] uppercase tracking-[0.3em] text-stone-400 hover:text-acid transition-colors"
        data-cursor="hover"
      >
        ← CONTINUE BROWSING
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8">
          {items.map((it) => (
            <CartLine key={it.purchaseKey} item={it} />
          ))}
        </div>

        <aside className="lg:col-span-4">
          {/* Dark surface so the sidebar reads as part of the bold canvas
              instead of a high-contrast bone slab that visually screamed. */}
          <div className="lg:sticky lg:top-32 bg-ink-900 border border-ink-700 p-8 space-y-6 text-bone-50">
            <p className="text-mono text-[12px] uppercase tracking-[0.3em] text-acid">
              ▶ ORDER SUMMARY
            </p>
            <dl className="space-y-3 text-sm">
              <div className="flex items-baseline justify-between">
                <dt className="text-stone-400">Subtotal</dt>
                <dd className="font-medium text-bone-50 tabular-nums">{formatMoney(subtotal, currency)}</dd>
              </div>
              {savings > 0 && (
                <div className="flex items-baseline justify-between">
                  <dt className="text-stone-400">You save</dt>
                  <dd className="text-acid font-medium tabular-nums">
                    −{formatMoney(savings, currency)}
                  </dd>
                </div>
              )}
              <div className="flex items-baseline justify-between">
                <dt className="text-stone-400">Delivery</dt>
                <dd className="text-stone-400">Calculated at checkout</dd>
              </div>
            </dl>
            <div className="border-t border-ink-700 pt-4 flex items-baseline justify-between">
              <span className="text-mono text-[12px] uppercase tracking-[0.3em] text-acid">
                Total
              </span>
              <span className="font-display font-black italic tracking-[-0.02em] text-3xl text-bone-50 tabular-nums">
                {formatMoney(subtotal, currency)}
              </span>
            </div>

            <div>
              <label className="text-mono text-[12px] uppercase tracking-[0.3em] text-stone-400">
                Promo code
              </label>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  applyPromo();
                }}
                className="mt-2 flex border border-ink-700 bg-ink-950"
              >
                <input
                  value={promoCode}
                  onChange={(e) => {
                    setPromoCode(e.target.value);
                    setPromoApplied(false);
                  }}
                  placeholder="SWEED10"
                  className="min-w-0 flex-1 bg-transparent px-3 py-2.5 outline-none text-sm text-bone-50 placeholder:text-stone-500"
                />
                <button
                  type="submit"
                  disabled={!promoCode.trim()}
                  className="shrink-0 whitespace-nowrap px-4 text-mono text-[12px] uppercase tracking-[0.25em] text-bone-50 hover:bg-acid hover:text-ink-950 transition-colors disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-bone-50"
                  data-cursor="hover"
                >
                  {promoApplied ? "Applied" : "Apply"}
                </button>
              </form>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full"
              disabled={checkoutAvailability?.state !== "available"}
              onClick={() => navigate("/demo/bold/checkout")}
            >
              Checkout
            </Button>
            {blockedReason && (
              <p className="text-mono text-[12px] uppercase tracking-[0.25em] text-scarlet text-center">
                {blockedReason}
              </p>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
