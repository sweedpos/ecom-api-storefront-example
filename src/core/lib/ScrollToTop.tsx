import { useEffect } from "react";
import { useLocation } from "react-router";

/**
 * Scroll the document back to the top whenever the URL pathname changes.
 * Mounted once at the router root so both themes inherit the behaviour.
 * Uses `behavior: "auto"` so the jump is instant — Lenis (smooth scroll)
 * and Framer's page transition would otherwise stack into a noticeable
 * lag.
 */
export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);
  return null;
}
