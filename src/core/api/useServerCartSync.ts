import { useEffect, useRef } from "react";
import { useIsMutating, useQueryClient } from "@tanstack/react-query";
import { selectIsAuthenticated, useAuth } from "@core/store/auth";
import { useServerCart } from "@core/store/serverCart";
import { useScope } from "@core/store/scope";
import { useCreateCart, useTransferCart } from "./cart/mutations";
import { cartKeys } from "./cart/keys";
import { checkoutKeys } from "./checkout/keys";
import { toWireSaleType } from "./shared";

/**
 * Mount once in each theme's RootLayout to keep the cart in sync with sign-in.
 * Guest carts are created on the first add, not on page load.
 *
 * For a signed-in shopper, POST /carts creates or returns the account cart. This
 * ensures a destination exists even for new accounts before any transfer or update.
 * On sign-in with a guest cart, PUT /carts/current merges its items into that cart.
 * The guest's delivery and payment choices can replace existing account selections.
 *
 * Without a guest cart to transfer, resolve `current` directly. Remove cached
 * cart and checkout data first: `current` is shared across accounts on this device.
 */
export function useServerCartSync() {
  const cartId = useServerCart((s) => s.cartId);
  const setCartId = useServerCart((s) => s.setCartId);
  const isAuthenticated = useAuth(selectIsAuthenticated);
  const saleType = useScope((s) => s.saleType);
  const isResident = useScope((s) => s.isResident);
  const qc = useQueryClient();

  const createCart = useCreateCart();
  const transferCart = useTransferCart();

  // Wait for any in-flight guest POST before deciding whether there is a cart to merge.
  const isCreatingCart = useIsMutating({ mutationKey: ["cart", "create"] }) > 0;

  // Fold an anonymous cart into the user cart on the sign-in transition only — not on cold
  // load with an already-authenticated persisted session (wasAuthenticated seeds from the
  // current value, so a page refresh while signed in never re-fires this).
  const wasAuthenticated = useRef(isAuthenticated);
  // While merging, clear the guest ID to avoid sending authenticated requests to a
  // cart the account does not own (403). Do not resolve `current` until the merge ends.
  const mergeInFlight = useRef(false);
  useEffect(() => {
    // Preserve the sign-in transition until the guest cart ID is available.
    if (isAuthenticated && isCreatingCart) return;

    const justSignedIn = isAuthenticated && !wasAuthenticated.current;
    wasAuthenticated.current = isAuthenticated;
    if (!justSignedIn || !cartId || cartId === "current") return;

    const anonymousCartId = cartId;
    mergeInFlight.current = true;
    setCartId(null);
    const restoreOnFailure = () => {
      mergeInFlight.current = false;
      setCartId(anonymousCartId);
    };
    createCart.mutate(
      { settings: { saleType: toWireSaleType(saleType), isResident } },
      {
        onSuccess: () => {
          transferCart.mutate(
            { sourceCartId: anonymousCartId, mode: "merge" },
            {
              onSuccess: () => {
                mergeInFlight.current = false;
                setCartId("current");
              },
              onError: restoreOnFailure,
            },
          );
        },
        onError: restoreOnFailure,
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, cartId, isCreatingCart]);

  // A null ID during creation or transfer does not mean the shopper has no cart.
  useEffect(() => {
    if (!isAuthenticated || cartId || mergeInFlight.current || isCreatingCart) return;
    qc.removeQueries({ queryKey: cartKeys.cart("current") });
    // Same shared-key collision risk as the cart cache above — `useCheckout`'s query key is also
    // rooted at `["cartCheckout", storeId, "current", ...]`.
    qc.removeQueries({ queryKey: checkoutKeys.checkout("current") });
    createCart.mutate(
      { settings: { saleType: toWireSaleType(saleType), isResident } },
      { onSuccess: () => setCartId("current") },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, cartId, setCartId, qc, isCreatingCart]);
}
