# Sweed demo storefront — Architecture

## 1. The big picture

This repo is a **single Vite + React app** that hosts **two visual
themes** of the same storefront, served from one origin under two URL
prefixes:

```
http://localhost:5173/demo/light  → restrained-premium
http://localhost:5173/demo/bold   → bold-edgy
```

Both themes share the **same API layer, cart, scope (Med/Rec, age
gate), motion primitives and tokens**. They differ in **typography,
colour, layout, copy** — i.e. the design surface.

You can compare both themes without rebuilding the app. See §6 for
how to extract a single theme.

## 2. Folder layout

```
src/
  main.tsx                  ← bootstraps QueryClient + RouterProvider
  router.tsx                ← merges both route trees into one
                              createBrowserRouter
  core/                     ← shared, theme-agnostic
    api/                    ← fetcher, types, queries, keys
    store/                  ← Zustand stores: auth, serverCart, cartDrawer,
                              scope, aiPicker
    theme/tokens.css        ← `@theme` union + body[data-theme] override
    lib/                    ← cn, format, FadeEdge, ScrollToTop,
                              scrollLock, useDragScroll, useScrollEdges,
                              carouselRule, aiPicker config
    motion/                 ← KineticText, RevealOnScroll, FitText,
                              Counter, ParallaxImage, SoftCursor
  themes/
    restrained-premium/     ← editorial bone/emerald look
      components/{ui,layout,catalog,pdp,cart,sections,picker}/
      pages/                ← Home, Catalog, Category, Product,
                              Cart, Stores, About, Contact, …
      routes.tsx            ← `restrainedRoutes: RouteObject[]` at /demo/light
    bold-edgy/              ← brutalist ink/acid look
      components/{ui,layout,catalog,pdp,cart,sections,picker}/
      pages/                ← same surface as restrained
      store/preview.ts      ← bold-only PDP-as-drawer state
      theme/utilities.css   ← bold-only keyframes + skeleton outline
      routes.tsx            ← `boldRoutes: RouteObject[]` at /demo/bold

content/                    ← static fixtures (blog posts JSON)
docs/                       ← architecture and API integration
```

### Aliases

Configured in [vite.config.ts](../vite.config.ts) and
[tsconfig.app.json](../tsconfig.app.json):

| Alias          | Maps to                                    | Use from        |
| -------------- | ------------------------------------------ | --------------- |
| `@core/*`      | `src/core/*`                               | both themes     |
| `@bold/*`      | `src/themes/bold-edgy/*`                   | **bold only**   |
| `@restrained/*`| `src/themes/restrained-premium/*`          | **restrained only** |
| `@content/*`   | `content/*`                                | both themes     |
| `@/*`          | `src/*`                                    | escape hatch    |

Keep the themes independent so either can run on its own. Neither theme
should import the other, and `@core/*` should not import either theme.

## 3. How the theme split actually works

1. [src/router.tsx](../src/router.tsx) combines both route trees in one
   `createBrowserRouter`. Light uses absolute paths under `/demo/light`;
   Bold uses relative child paths under `/demo/bold`. `/` and `/demo`
   redirect to `/demo/light`; legacy `/bold/*` links redirect to `/demo/bold`.

2. Each theme has its own `RootLayout`. On mount the layout sets
   `document.body.dataset.theme = "restrained-premium" | "bold-edgy"`
   inside a `useLayoutEffect` (so the attribute is set before the
   first paint).

3. [src/core/theme/tokens.css](../src/core/theme/tokens.css) declares
   **one Tailwind v4 `@theme` block** with the union of all design
   tokens (restrained defaults). The bold values override under
   `body[data-theme="bold-edgy"] { … }`. Tailwind v4 compiles utility
   classes to `var(--color-xxx)` references, so flipping the body
   attribute re-resolves every utility on the page at runtime — no
   class swap required.

4. Per-theme runtime extras (bold's `skeleton-outline`, `acid-flicker`,
   `scan-line`, `--skeleton-angle`) live in
   [src/themes/bold-edgy/theme/utilities.css](../src/themes/bold-edgy/theme/utilities.css),
   imported once from [src/main.tsx](../src/main.tsx). When extracting
   the bold theme to its own repo, that single import line moves with
   it.

## 4. State

| Store | Where | Persisted? | Theme-aware? |
| --- | --- | --- | --- |
| `useAuth` | [src/core/store/auth.ts](../src/core/store/auth.ts) | `ostara.auth.v1` (token, tokenType, expiresAt, userId) | no |
| `useServerCart` | [src/core/store/serverCart.ts](../src/core/store/serverCart.ts) | `ostara.serverCartId.v1` — just the `cartId` pointer; the cart's actual contents live server-side, read via TanStack Query (`useCartQuery`/`useServerCartView`) | no |
| `useCartDrawer` | [src/core/store/cartDrawer.ts](../src/core/store/cartDrawer.ts) | in-memory only — just the open/closed flag | no |
| `usePendingCartAdds` | [src/core/store/pendingCartAdds.ts](../src/core/store/pendingCartAdds.ts) | in-memory only — quantities for purchase keys added but not yet in the query cache (no cart yet, or a cart that's never held that item), folded into `useServerCartView`'s `count` for an optimistic header badge | no |
| `useScope` | [src/core/store/scope.ts](../src/core/store/scope.ts) | `ostara.scope.v1` (saleType, ageVerified, birthDate, isResident) | no |
| `useAiPicker` | [src/core/store/aiPicker.ts](../src/core/store/aiPicker.ts) | in-memory only | no |
| `usePreview` | [src/themes/bold-edgy/store/preview.ts](../src/themes/bold-edgy/store/preview.ts) | in-memory only | **bold-only**, the drawer-style PDP preview |

Both themes share the shopper session and cart on the same origin. For
example, a shopper who signs in on `/demo/light` can open `/demo/bold`
with the same account. The API stores cart contents; the browser persists
only the guest cart ID. Signed-in requests use `current` with a bearer token.

## 5. API layer

Both themes use Sweed's **ecom-public-api** for the catalog, cart, sign-in,
registration, account, pickup checkout, order placement, order history and
hosted payment links. See [API.md](API.md) for the request sequence.

`src/core/api/` is organized by endpoint domain (`cart/`, `checkout/`,
`orders/`, `users/`, each with their own `models.ts`/`keys.ts`/`queries.ts`/
`mutations.ts`).

- Base path: proxied via Vite `/api → VITE_API_TARGET` (see
  [vite.config.ts](../vite.config.ts)). Default:
  `https://api-demo.sweedpos.com/ecom`.
- **Auth:** the browser sends `X-API-KEY` with every request. After sign-in, it
  also sends `Authorization: Bearer <token>` (from `store/auth.ts`) —
  see [src/core/api/client.ts](../src/core/api/client.ts).
- Each domain's `models.ts` is written by hand and covers only what the demo
  uses. `npm run gen:api` generates types for the full api-demo OpenAPI v2 spec
  into `src/core/api/schema.d.ts` for reference. The file is not committed.

## 6. Using a single theme

To build a single-theme storefront, start with a working copy of the demo.
For example, to keep only Bold:

1. Keep `src/core/`, `src/themes/bold-edgy/`, `public/` and `content/`.
   Retain the `@core`, `@bold` and `@content` aliases and the shared build files.
2. In `src/router.tsx`, remove `restrainedRoutes` and redirect `/` and `/demo`
   to `/demo/bold`. Keep the `/demo/bold` prefix unless you also update links,
   navigation calls and return URLs throughout the theme.
3. Keep the imports of `tokens.css` and `utilities.css` in `main.tsx`.
   Bold relies on the shared token defaults and the `body[data-theme="bold-edgy"]`
   overrides applied by `RootLayout`.
4. Remove `src/themes/restrained-premium/` and the `@restrained` alias from
   `vite.config.ts` and `tsconfig.app.json` once nothing imports them.
5. Run `npm run build` and check direct links, sign-in and the cart in preview.

See [Out of scope](../README.md#out-of-scope) for the demo's boundaries.
