/**
 * Only accept same-origin, in-app paths from `?returnTo=`. Anything else falls back to `fallback`
 * instead of being handed to `navigate()`, to avoid an open redirect. The value is parsed the way
 * a browser would parse it, because "//evil.com", "/\\evil.com" and "/<tab>/evil.com" all resolve
 * to another origin.
 */
export function sanitizeReturnTo(value: string | null, fallback: string): string {
  if (!value?.startsWith("/")) return fallback;
  try {
    const { origin } = window.location;
    const url = new URL(value, origin);
    // "/.//evil.com" stays on this origin, but its normalized path is "//evil.com".
    if (url.origin !== origin || url.pathname.startsWith("//")) return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}
