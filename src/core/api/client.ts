import { useAuth } from "@core/store/auth";

// Store IDs from GET /v2/stores are opaque strings, not integers.
const STORE_ID = (import.meta.env.VITE_STORE_ID as string) || "1";
// Keep API requests under the deployment base (e.g. /ecom/ → /ecom/api).
const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "") + "/api";
// The API identifies the storefront by the X-API-KEY header on every request.
const API_KEY = (import.meta.env.VITE_API_KEY as string | undefined) || "";

export const config = {
  storeId: STORE_ID,
  base: API_BASE,
};

export class ApiError extends Error {
  status: number;
  body: unknown;
  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

/**
 * Best-effort human-readable message for a mutation/query error. The API's error bodies
 * follow RFC 9110 ProblemDetails (`{detail: string, ...}`) — surface that when present
 * (e.g. "Field 'Phone' is required for registration ...") instead of ApiError's generic
 * `METHOD path → status` message, which tells a user nothing actionable.
 */
export function apiErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const body = error.body;
    if (body && typeof body === "object" && typeof (body as { detail?: unknown }).detail === "string") {
      return (body as { detail: string }).detail;
    }
  }
  return error instanceof Error ? error.message : "Something went wrong";
}

type QueryParams = Record<string, string | number | boolean | undefined | null | string[]>;
type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

/**
 * Every request carries the storefront's API key. Signed-in shoppers also send
 * their bearer token.
 */
async function request<T>(
  method: Method,
  path: string,
  opts?: { query?: QueryParams; body?: unknown },
): Promise<T> {
  const url = new URL(API_BASE + path, window.location.origin);
  if (opts?.query) {
    for (const [key, value] of Object.entries(opts.query)) {
      if (value === undefined || value === null) continue;
      if (Array.isArray(value)) {
        for (const v of value) url.searchParams.append(key, String(v));
      } else {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const headers: Record<string, string> = { Accept: "application/json" };
  if (API_KEY) headers["X-API-KEY"] = API_KEY;
  const token = useAuth.getState().token;
  if (token) headers.Authorization = `Bearer ${token.value}`;

  let body: BodyInit | undefined;
  if (opts?.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(opts.body);
  }

  const res = await fetch(url.toString().replace(window.location.origin, ""), {
    method,
    headers,
    body,
  });

  let responseBody: unknown = null;
  const text = await res.text();
  if (text) {
    try {
      responseBody = JSON.parse(text);
    } catch {
      responseBody = text;
    }
  }

  if (!res.ok) {
    // Only auto-clear on 401 when THIS request actually carried a bearer token — a 401 can
    // also mean a missing/invalid X-API-KEY on a fully anonymous call, which has nothing to
    // do with the user's session and shouldn't sign anyone out.
    if (res.status === 401 && token) {
      useAuth.getState().clear();
    }
    throw new ApiError(`${method} ${path} → ${res.status}`, res.status, responseBody);
  }
  return responseBody as T;
}

export function apiGet<T>(path: string, query?: QueryParams): Promise<T> {
  return request<T>("GET", path, { query });
}

export function apiPost<T>(path: string, body?: unknown, query?: QueryParams): Promise<T> {
  return request<T>("POST", path, { query, body });
}

export function apiPut<T>(path: string, body?: unknown, query?: QueryParams): Promise<T> {
  return request<T>("PUT", path, { query, body });
}

export function apiPatch<T>(path: string, body?: unknown, query?: QueryParams): Promise<T> {
  return request<T>("PATCH", path, { query, body });
}

export function apiDelete<T>(path: string, body?: unknown, query?: QueryParams): Promise<T> {
  return request<T>("DELETE", path, { query, body });
}

export const storePath = (suffix = "") =>
  `/v2/stores/${STORE_ID}${suffix}`;
