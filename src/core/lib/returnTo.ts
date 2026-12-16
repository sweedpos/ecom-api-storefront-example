/**
 * Only accept same-origin, in-app relative paths from `?returnTo=` — anything else (an absolute
 * URL, or a protocol-relative "//evil.com", which browsers treat as absolute) falls back to
 * `fallback` instead of being handed to `navigate()`, to avoid an open redirect.
 */
export function sanitizeReturnTo(value: string | null, fallback: string): string {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  if (/^\/\\/.test(value)) return fallback;
  return value;
}
