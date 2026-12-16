import { useLayoutEffect } from "react";

/**
 * Swaps the document's `<link rel="icon">` href for the duration of the mounted theme, restoring
 * the previous href on unmount — same restore-on-unmount shape as each RootLayout's own
 * `document.body.dataset.theme` effect, for the same reason (only one `index.html` serves both
 * themes, so the DOM-level override has to be undone when navigating away).
 *
 * `filename` is a bare public/ filename (e.g. "favicon-light.svg"), NOT an absolute path.
 * `index.html`'s own static `<link rel="icon" href="/favicon.svg">` gets its `/` prefix rewritten
 * to the deploy prefix automatically by Vite's HTML build step (confirmed: builds to
 * `/ecom/favicon.svg` under `VITE_BASE=/ecom/`) — but that rewrite only applies to the HTML file
 * itself, not to hrefs set at runtime from JS. A hardcoded `/favicon-light.svg` here 404s on any
 * subpath deploy (e.g. solutions.sweedpos.com/ecom/...). Prefixing with `import.meta.env.BASE_URL`
 * (already the source of truth for the router's `basename` and the `/api` proxy prefix — see
 * vite.config.ts) is what makes this resolve correctly in both places.
 */
export function useFavicon(filename: string) {
  const href = `${import.meta.env.BASE_URL}${filename}`;
  useLayoutEffect(() => {
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) return;
    const previous = link.href;
    link.href = href;
    return () => {
      link.href = previous;
    };
  }, [href]);
}
