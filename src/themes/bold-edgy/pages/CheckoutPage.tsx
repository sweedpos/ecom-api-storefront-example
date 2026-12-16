import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerCartView } from "@core/api/cart/useServerCartView";
import { cartKeys } from "@core/api/cart/keys";
import { useServerCart } from "@core/store/serverCart";
import { useAuth, selectIsAuthenticated } from "@core/store/auth";
import type { CartItemChange } from "@core/api/shared";
import { useCheckout } from "@core/api/checkout/queries";
import { useUpdateCheckout } from "@core/api/checkout/mutations";
import { buildCheckoutUpdate } from "@core/api/checkout/helpers";
import { checkoutKeys } from "@core/api/checkout/keys";
import type { GetCheckoutResponse } from "@core/api/checkout/models";
import { useCreateOrder } from "@core/api/orders/mutations";
import { isOrderCreated } from "@core/api/orders/models";
import { ContactsStep } from "@bold/components/checkout/ContactsStep";
import { PickupStep } from "@bold/components/checkout/PickupStep";
import { PaymentStep } from "@bold/components/checkout/PaymentStep";
import { PromoLoyaltyStep } from "@bold/components/checkout/PromoLoyaltyStep";
import { ReviewStep } from "@bold/components/checkout/ReviewStep";
import { CartChangedBanner } from "@bold/components/checkout/CartChangedBanner";

type Step =
  | { kind: "contacts" }
  | { kind: "pickup" }
  | { kind: "payment" }
  | { kind: "promo" }
  | { kind: "review" };

const STEP_ORDER: Step["kind"][] = ["contacts", "pickup", "payment", "promo", "review"];
const STEP_LABEL: Record<Step["kind"], string> = {
  contacts: "Contacts",
  pickup: "Pickup",
  payment: "Payment",
  promo: "Promo & loyalty",
  review: "Review",
};

export default function CheckoutPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { cartId, items, isPending: cartLoading, checkoutAvailability } = useServerCartView();
  const isAuthenticated = useAuth(selectIsAuthenticated);
  const { data, isPending: checkoutLoading } = useCheckout(cartId);
  const updateCheckout = useUpdateCheckout(cartId ?? "");
  const createOrder = useCreateOrder();
  const setPointerCartId = useServerCart((s) => s.setCartId);
  const [orderCartChanged, setOrderCartChanged] = useState<CartItemChange[] | null>(null);
  const [placeOrderError, setPlaceOrderError] = useState<unknown>(null);
  const [step, setStep] = useState<Step>({ kind: "contacts" });
  // Build each step from the last PATCH response. The query refetch runs in the
  // background and may still contain stale guest details when the next step starts.
  const [checkout, setCheckout] = useState<GetCheckoutResponse | null>(null);
  useEffect(() => {
    if (data) setCheckout(data);
  }, [data]);

  // Guests without a cart ID have no cart to fetch. For signed-in shoppers,
  // a missing ID can mean a merge is in progress. Wait for the cart to load
  // before treating an empty item list as a reason to redirect.
  useEffect(() => {
    if (!cartId) {
      if (!isAuthenticated) navigate("/demo/bold/cart", { replace: true });
      return;
    }
    if (!cartLoading && items.length === 0) navigate("/demo/bold/cart", { replace: true });
  }, [isAuthenticated, cartLoading, cartId, items.length, navigate]);

  if (cartLoading || !cartId || items.length === 0 || checkoutLoading || !checkout) {
    return (
      <section className="container-max py-24 text-center text-stone-400">Loading checkout…</section>
    );
  }

  const patchSettings = async (
    overrides: Parameters<typeof buildCheckoutUpdate>[1],
    guestOverride?: Parameters<typeof buildCheckoutUpdate>[2],
  ) => {
    const response = await updateCheckout.mutateAsync(
      buildCheckoutUpdate(checkout, overrides, guestOverride),
    );
    setCheckout((prev) =>
      prev ? { ...prev, ...response, loyalty: { ...prev.loyalty, ...response.loyalty } } : prev,
    );
  };

  const mutationError = updateCheckout.isError ? updateCheckout.error : null;

  // Clear the submitted cart locally without deleting it on the server. Signed-in
  // shoppers resolve `current` again; guests get a new cart on their next add.
  async function cleanUpCartAfterOrder(submittedCartId: string) {
    qc.removeQueries({ queryKey: cartKeys.cart(submittedCartId) });
    qc.removeQueries({ queryKey: cartKeys.cart("current") });
    qc.removeQueries({ queryKey: checkoutKeys.checkout(submittedCartId) });
    qc.removeQueries({ queryKey: checkoutKeys.checkout("current") });
    setPointerCartId(null);
  }

  async function handlePlaceOrder() {
    if (!cartId) return;
    // Stock or sale type can change during checkout. Check the latest cart
    // availability again before placing the order.
    if (checkoutAvailability && checkoutAvailability.state !== "available") {
      setPlaceOrderError(
        new Error("This cart can no longer be checked out — go back to your bag for details."),
      );
      return;
    }
    setPlaceOrderError(null);
    try {
      const result = await createOrder.mutateAsync({ cartId });
      if (isOrderCreated(result)) {
        setOrderCartChanged(null);
        await cleanUpCartAfterOrder(cartId);
        navigate(`/demo/bold/orders/${result.orderId}`);
      } else {
        setOrderCartChanged(result.itemChanges);
        qc.invalidateQueries({ queryKey: cartKeys.cart(cartId) });
        qc.invalidateQueries({ queryKey: checkoutKeys.checkout(cartId) });
      }
    } catch (err) {
      setPlaceOrderError(err);
    }
  }

  return (
    <section className="container-max py-20 max-w-2xl">
      <p className="text-mono text-[12px] uppercase tracking-[0.3em] text-acid">▶ CHECKOUT</p>
      <h1 className="font-display font-black italic uppercase tracking-[-0.02em] text-5xl mt-4 leading-[0.95]">
        {STEP_LABEL[step.kind]}
      </h1>

      <nav className="mt-6 flex flex-wrap gap-1 text-mono text-[12px] uppercase tracking-[0.2em] text-stone-500">
        {STEP_ORDER.map((kind, i) => (
          <span key={kind} className={kind === step.kind ? "text-acid" : ""}>
            {i > 0 && <span className="mx-2 text-stone-600">→</span>}
            {STEP_LABEL[kind]}
          </span>
        ))}
      </nav>

      {checkout.itemChanges.length > 0 && <CartChangedBanner itemChanges={checkout.itemChanges} />}
      {orderCartChanged && orderCartChanged.length > 0 && (
        <CartChangedBanner itemChanges={orderCartChanged} />
      )}

      <div className="mt-10">
        {step.kind === "contacts" && (
          <ContactsStep
            data={checkout}
            patchSettings={patchSettings}
            isPending={updateCheckout.isPending}
            error={mutationError}
            onAdvance={() => setStep({ kind: "pickup" })}
          />
        )}
        {step.kind === "pickup" && (
          <PickupStep
            data={checkout}
            patchSettings={patchSettings}
            isPending={updateCheckout.isPending}
            error={mutationError}
            onAdvance={() => setStep({ kind: "payment" })}
            onBack={() => setStep({ kind: "contacts" })}
          />
        )}
        {step.kind === "payment" && (
          <PaymentStep
            data={checkout}
            patchSettings={patchSettings}
            isPending={updateCheckout.isPending}
            error={mutationError}
            onAdvance={() => setStep({ kind: "promo" })}
            onBack={() => setStep({ kind: "pickup" })}
          />
        )}
        {step.kind === "promo" && (
          <PromoLoyaltyStep
            data={checkout}
            patchSettings={patchSettings}
            isPending={updateCheckout.isPending}
            error={mutationError}
            onAdvance={() => setStep({ kind: "review" })}
            onBack={() => setStep({ kind: "payment" })}
          />
        )}
        {step.kind === "review" && (
          <ReviewStep
            data={checkout}
            onEdit={(kind) => setStep({ kind })}
            onBack={() => setStep({ kind: "promo" })}
            onPlaceOrder={handlePlaceOrder}
            isPlacingOrder={createOrder.isPending}
            placeOrderError={placeOrderError}
          />
        )}
      </div>
    </section>
  );
}
