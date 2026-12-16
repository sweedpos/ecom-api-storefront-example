import { useEffect } from "react";
import type Lenis from "lenis";

/**
 * Global registry for the active Lenis instance — set from the
 * provider, consumed by anyone who needs to pause smooth scroll
 * (modals, drawers, mega menu). Single source of truth so we don't
 * need React context plumbing for an effectively-singleton.
 */
declare global {
  // eslint-disable-next-line no-var
  var __ostaraLenis: Lenis | null | undefined;
}

export function registerLenis(instance: Lenis | null) {
  globalThis.__ostaraLenis = instance ?? null;
}

/**
 * Locks the host page scroll while the calling component is mounted.
 * Combines two mechanisms:
 *  • overflow: hidden on <html> + <body> — handles native wheel scroll
 *    on overlays that are NOT under Lenis (e.g. portals)
 *  • Lenis `.stop()` — stops the smooth-scroll loop so wheel events on
 *    the dimmed page underneath do nothing
 * Caller can opt out via `enabled = false` to support conditional use.
 */
export function useScrollLock(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPaddingRight = body.style.paddingRight;

    // Measure the scrollbar gutter before hiding it. Replacing it with
    // an equal padding-right on body keeps the layout width constant,
    // so the sticky header (and any other fixed chrome) doesn't snap
    // sideways the moment a drawer opens.
    const scrollbarWidth = window.innerWidth - html.clientWidth;
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";

    const lenis = globalThis.__ostaraLenis;
    lenis?.stop();

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.paddingRight = prevBodyPaddingRight;
      lenis?.start();
    };
  }, [enabled]);
}
