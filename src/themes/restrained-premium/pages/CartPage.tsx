import { Link, useNavigate } from "react-router";
import { useState } from "react";
import { useServerCartView } from "@core/api/cart/useServerCartView";
import { useAuth, selectIsAuthenticated } from "@core/store/auth";
import { CartLine } from "@restrained/components/cart/CartLine";
import { Button } from "@restrained/components/ui/Button";
import { ProductCarousel } from "@restrained/components/sections/ProductCarousel";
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
      <section className="container-max grid place-items-center text-center py-24 md:py-32 text-stone-500">
        Loading your bag…
      </section>
    );
  }

  if (!cartId || items.length === 0) {
    return (
      <>
        <section className="container-max grid place-items-center text-center py-24 md:py-32">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
              Your bag
            </p>
            <p className="font-display text-6xl mt-4 italic">Empty</p>
            <p className="text-stone-600 mt-6 max-w-sm mx-auto">
              Nothing in your bag yet. The catalog is a good place to start.
            </p>
            <Button as="link" to="/demo/light/products" variant="primary" size="lg" className="mt-10">
              Browse the catalog
            </Button>
          </div>
        </section>
        {/* Cross-sell: surface bestsellers so the empty bag becomes
            an entry into the catalog rather than a dead end. */}
        <ProductCarousel
          rule="bestSellers"
          title="Start with the bestsellers"
          viewAllHref="/demo/light/products?sort=popularityDesc"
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

      {/* Keep the browsing link within reach even for long carts. */}
      <Link
        to="/demo/light/products"
        className="inline-block mb-10 text-sm uppercase tracking-[0.3em] text-stone-500 hover:text-ink-950"
      >
        ← Continue browsing
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8">
          {items.map((it) => (
            <CartLine key={it.purchaseKey} item={it} />
          ))}
        </div>

        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-32 bg-bone-100 p-8 space-y-6">
            <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
              Order summary
            </p>
            <dl className="space-y-3 text-sm">
              <div className="flex items-baseline justify-between">
                <dt className="text-stone-600">Subtotal</dt>
                <dd className="font-medium">{formatMoney(subtotal, currency)}</dd>
              </div>
              {savings > 0 && (
                <div className="flex items-baseline justify-between">
                  <dt className="text-stone-600">You save</dt>
                  <dd className="text-emerald-deep font-medium">
                    −{formatMoney(savings, currency)}
                  </dd>
                </div>
              )}
              <div className="flex items-baseline justify-between">
                <dt className="text-stone-600">Delivery</dt>
                <dd className="text-stone-500">Calculated at checkout</dd>
              </div>
            </dl>
            <div className="border-t border-ink-950/10 pt-4 flex items-baseline justify-between">
              <span className="text-sm uppercase tracking-[0.3em] text-stone-500">
                Total
              </span>
              <span className="font-display text-3xl">
                {formatMoney(subtotal, currency)}
              </span>
            </div>

            <div>
              <label className="text-sm uppercase tracking-[0.3em] text-stone-500">
                Promo code
              </label>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  applyPromo();
                }}
                // Form wrapper so Enter submits on mobile (the keyboard
                // Done key) and an explicit shrink-0 on Apply keeps the
                // button visible at 320px-wide viewports.
                className="mt-2 flex border border-ink-950/15"
              >
                <input
                  value={promoCode}
                  onChange={(e) => {
                    setPromoCode(e.target.value);
                    setPromoApplied(false);
                  }}
                  placeholder="SWEED10"
                  className="min-w-0 flex-1 bg-transparent px-3 py-2.5 outline-none text-sm placeholder:text-stone-400"
                />
                <button
                  type="submit"
                  disabled={!promoCode.trim()}
                  className="shrink-0 whitespace-nowrap px-4 text-sm uppercase tracking-[0.25em] hover:bg-ink-950 hover:text-bone-50 transition-colors disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-ink-950"
                  data-cursor="hover"
                >
                  {promoApplied ? "Applied" : "Apply"}
                </button>
              </form>
            </div>

            {/* Short label — "Proceed to checkout" overflows the
                narrow lg:col-span-4 sidebar at 1024-1280px once the
                Button bakes in uppercase + tracking. */}
            <Button
              variant="primary"
              size="lg"
              className="w-full"
              disabled={checkoutAvailability?.state !== "available"}
              onClick={() => navigate("/demo/light/checkout")}
            >
              Checkout
            </Button>
            {blockedReason && (
              <p className="text-sm uppercase tracking-[0.25em] text-center text-accent-rose">
                {blockedReason}
              </p>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
