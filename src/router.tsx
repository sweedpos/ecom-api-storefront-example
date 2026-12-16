import { Navigate, createBrowserRouter } from "react-router";
import type { RouteObject } from "react-router";
import { restrainedRoutes } from "@restrained/routes";
import { boldRoutes } from "@bold/routes";

/**
 * Single browser router that mounts both demo storefronts side-by-side:
 * - /demo/light/* → restrained-premium
 * - /demo/bold/*  → bold-edgy
 *
 * Bare and legacy entry points redirect to a theme root so shared links
 * keep working: / and /demo → /demo/light, /bold → /demo/bold.
 *
 * The active visual theme is controlled by the body[data-theme="..."] attr
 * each RootLayout sets on mount. Tailwind v4 utilities resolve to
 * `var(--color-...)`, so the override scope in `core/theme/tokens.css`
 * applies the second theme without any class swap.
 */
const redirects: RouteObject[] = [
  { path: "/", element: <Navigate to="/demo/light" replace /> },
  { path: "/demo", element: <Navigate to="/demo/light" replace /> },
  { path: "/bold", element: <Navigate to="/demo/bold" replace /> },
  { path: "/bold/*", element: <Navigate to="/demo/bold" replace /> },
];

export const router = createBrowserRouter([...redirects, ...restrainedRoutes, ...boldRoutes], {
  // BASE_URL is "/" locally and e.g. "/ecom/" when built with VITE_BASE.
  basename: import.meta.env.BASE_URL.replace(/\/$/, "") || "/",
});
