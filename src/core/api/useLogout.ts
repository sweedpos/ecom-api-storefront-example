import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@core/store/auth";

/**
 * Signing out clears the local session and cart ID. Remove cached cart and checkout
 * data rather than just marking it stale: the next account on this device uses the
 * same `current` key and must not see the previous shopper's data while refetching.
 */
export function useLogout() {
  const qc = useQueryClient();
  return () => {
    useAuth.getState().clear();
    qc.removeQueries({ queryKey: ["cart"] });
    qc.removeQueries({ queryKey: ["cartItems"] });
    qc.removeQueries({ queryKey: ["cartCheckout"] });
  };
}
