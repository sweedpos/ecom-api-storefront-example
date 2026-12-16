# Demo storefront for the Sweed eCommerce API

This React app shows how to integrate Sweed's `ecom-public-api` for catalog
browsing, cart management, email sign-in, registration, pickup checkout and
order history. Both themes can place orders and redirect shoppers to hosted
payment when available. This is an integration example, not a production deployment.

The brand story, testimonials, statistics and sample promotions in this demo
are fictional. They do not describe Sweed or its customers.

[Light demo](https://solutions.sweedpos.com/ecom/demo/light) ·
[Bold demo](https://solutions.sweedpos.com/ecom/demo/bold) ·
[Public API docs](https://solutions.sweedpos.com/ecom/showcase/) ·
[Integration notes](docs/API.md) · [Architecture](docs/ARCHITECTURE.md)

## Getting started

You'll need Node 20+, npm 10+, network access to `api-demo.sweedpos.com`,
and an [API key](https://solutions.sweedpos.com/ecom/showcase/#api-access)
with access to the store you want to use. Use a test store: the demo makes
real API requests, including order creation.

```bash
git clone https://github.com/sweedpos/ecom-api-storefront-example.git
cd ecom-api-storefront-example
npm ci
cp .env.example .env.local
```

1. Set `VITE_API_KEY` in `.env.local`.
2. List the stores your key can access:

   ```bash
   curl -H "X-API-KEY: <your key>" https://api-demo.sweedpos.com/ecom/v2/stores
   ```

3. In `.env.local`, replace `your-store-id` with the `id` of your test store.
4. Start the dev server:

   ```bash
   npm run dev
   ```

5. Open [Light](http://localhost:5173/demo/light) or
   [Bold](http://localhost:5173/demo/bold).

Other scripts:

```bash
npm run build       # tsc -b && vite build
npm run preview     # serve dist/ on :4173
npm run typecheck   # tsc -b --noEmit
npm run gen:api     # optional: generate types for the full API (not committed)
```

## Two storefronts, one server

Light and Bold share the same API client, cart and shopper session.
Switch between their URL prefixes to compare the two themes without rebuilding.

| URL prefix      | Theme                | Vibe                                                          |
| --------------- | -------------------- | ------------------------------------------------------------- |
| `/demo/light`   | **Restrained Premium** | Bone palette, deep emerald accent, Fraunces serif + Inter, generous whitespace, restrained motion |
| `/demo/bold`    | **Bold / Edgy**      | Near-black canvas, acid-green + scarlet accents, Inter Display, brutalist grids, sharper motion  |

After [starting the server](#getting-started), compare the catalogs side by side:

```
http://localhost:5173/demo/light/products
http://localhost:5173/demo/bold/products
```

### How the switch actually works

- One `createBrowserRouter` mounts both route trees:
  - `restrainedRoutes` at `/demo/light`, `/demo/light/products`, `/demo/light/cart`, …
  - `boldRoutes` under a `/demo/bold` parent with relative child paths.
- Each theme has its own `RootLayout`. On mount it sets
  `document.body.dataset.theme` (`"restrained-premium"` or `"bold-edgy"`)
  and restores the previous value on unmount.
- `src/core/theme/tokens.css` declares the **union** of all design tokens
  inside one Tailwind v4 `@theme` block. Bold-edgy values override the
  defaults under the `body[data-theme="bold-edgy"]` scope. Tailwind v4
  emits utilities as `var(--color-...)`, so flipping the body attribute
  re-resolves every utility on the page without any class swap.
- Cart, scope (Med/Rec), API client, and hand-written API
  types all live in `src/core/` and are shared across both themes.

## Stack

- **Vite** + **React 18** + **TypeScript** (strict)
- **Tailwind CSS v4** — CSS-first config in `src/core/theme/tokens.css`
  via `@theme`; runtime override under `body[data-theme="bold-edgy"]`
- **React Router v7** (SPA, lazy routes, two route trees)
- **TanStack Query** for catalog/PDP data and the server cart, skeletons, retries
- **Zustand + persist** for auth, the server cart's `cartId` pointer, Med/Rec
  scope and age gate. The product preview and cart drawer are in memory only
  (see [Architecture §4](docs/ARCHITECTURE.md#4-state)).
- **TanStack Form + Zod** for the sign-in/registration forms
- **Framer Motion** + **Lenis** smooth scroll + custom soft-follow cursor +
  kinetic text + reveal-on-scroll wrappers
- **lucide-react** icons, **react-markdown** for blog bodies
- **openapi-typescript** for optional reference types (`npm run gen:api`)

## Environment

`.env.local`:

```
VITE_STORE_ID=your-store-id
VITE_DEFAULT_SALE_TYPE=Recreational
VITE_API_TARGET=https://api-demo.sweedpos.com/ecom
VITE_API_KEY=<per-environment ecom api key>
```

Store IDs are opaque strings, not integers.

`VITE_API_KEY` is **required**. The browser sends it in the `X-API-KEY` header
on every request. The eCommerce API uses publishable `pk_*` keys, which are
[designed for browser and mobile apps](https://solutions.sweedpos.com/ecom/showcase/#api-access).
Vite embeds the key and `VITE_STORE_ID` in the build. After changing either,
restart the dev server or rebuild.

The app calls the API through the relative path `/api`. The Vite dev and preview
servers forward `/api/*` to `VITE_API_TARGET` without the `/api` prefix, because
the API accepts cross-origin requests only from `https` origins.

The static build does not include this forwarding. For deployment, serve `dist/`
and forward `/api/*` on the same origin to the API in the same way.

See [docs/API.md](docs/API.md) for endpoint examples and integration notes.

## Project layout

```
content/                  # static fixtures (blog posts JSON)
docs/                     # API integration and architecture
public/                   # favicons
src/
  core/                   # SHARED across both themes
    api/                  # see "API layer" section below — grouped by endpoint domain
    store/                # auth, serverCart (cartId pointer), cartDrawer
                          #   (open/closed flag, not persisted), pendingCartAdds
                          #   (optimistic add quantities, not persisted), scope, aiPicker
    theme/tokens.css      # master @theme block + body[data-theme] override
    lib/                  # cn, format, images, FadeEdge, ScrollToTop,
                          #   useScrollEdges, useDragScroll, scrollLock,
                          #   carouselRule, aiPicker, lenis provider
    motion/               # KineticText, RevealOnScroll, FitText,
                          #   Counter, ParallaxImage, SoftCursor
  themes/
    restrained-premium/
      components/         # ui, layout, catalog, pdp, cart, sections, picker
      pages/              # Home, Catalog, Category, Product, Cart,
                          #   Stores, About, …
      routes.tsx          # exports restrainedRoutes (mounted at /demo/light)
    bold-edgy/
      components/         # ui, layout, catalog, pdp, cart, sections, picker
      pages/              # same surface as restrained
      store/preview.ts    # bold-only PDP-as-drawer state
      theme/utilities.css # bold-only keyframes + skeleton outline
      routes.tsx          # exports boldRoutes (mounted at /demo/bold)
  router.tsx              # combines restrainedRoutes + boldRoutes
  main.tsx                # QueryClient + RouterProvider
```

See [Architecture](docs/ARCHITECTURE.md) for how the themes share code
and how to build a storefront with just one theme.

## Routes

The theme prefix (`/demo/light` or `/demo/bold`) opens the home page. Append
one of these paths for a specific page, e.g. `/demo/light/cart` or `/demo/bold/cart`.

```
/products               Catalog
/products/:productId    Product details
/categories/:categoryId Category
/promotions             Offers grid
/promotions/:promotionId Single promotion
/carousels/:carouselId  Curated lane
/cart                   Bag
/checkout               Pickup checkout
/signin                 Sign in / register
/account                Account
/orders                 Order history
/orders/:orderId        Order details and hosted payment link when available
/stores                 Store information
/about /contact /faq    Static pages
/privacy /terms         Legal
/blog /blog/:slug       Editorial
```

## API endpoints

The hooks in `src/core/api/` use `/v2/stores/{storeId}` as the base path
unless noted:

- `GET /v2/stores` (no `storeId` — lists all stores; `useStores` in
  the catalog `queries.ts`. Unused elsewhere since this app is
  single-tenant via `VITE_STORE_ID`, but the hook exists.)
- `GET /` — store branding, contacts, location
- `GET /categories[/{id}]` — nested categories with filters
- `GET /products[/{id}]` — search, sort, pagination, full attributes
- `GET /carousels[/{id}]` — curated lanes
- `GET /promotions[/{id}]` — active offers with banners
- `GET /brands[/{id}]` — brands with at least one in-stock product,
  including images and filters. The demo provides `useBrands` and `useBrand`
  hooks but does not use them in the UI.
- `GET /upsells/ai-picker`, `GET /upsells/ai-picker/products` — questions
  and ranked product matches. The demo uses [a client-side picker](src/core/lib/aiPicker.ts)
  instead of these endpoints.
- `POST /carts`, `GET/DELETE /carts/{id}`, `PUT /carts/current`,
  `PUT /carts/{id}/settings`, `GET/PATCH /carts/{id}/items`,
  `GET/PATCH /carts/{id}/checkout` — cart, merge on sign-in and checkout
- `POST /orders`, `GET /orders[/{id}]`, `POST .../payment-link` — order
  creation, order history, hosted-redirect payment link
- `POST /users`, `POST /users/send-otp`, `POST /users/sign-in`,
  `GET/DELETE /users/{id}`, `GET .../settings`, `GET /auth/introspect`
  — registration, email OTP sign-in, profile, settings and token introspection

Catalog queries send `Scope.SaleType` as `recreational` or `medical` based
on the Med/Rec toggle. Pagination uses `Pagination.Page` and `Pagination.PageSize`.
See the [API reference](https://api-demo.sweedpos.com/docs/#ecom-api-v2)
for request and response schemas.

## API layer

`src/core/api/` is organized **by endpoint domain**:

```
src/core/api/
  client.ts               # shared transport: apiGet/apiPost/apiPut/apiPatch/apiDelete,
                           #   X-API-KEY + Authorization: Bearer attachment, ApiError
  keys.ts, models.ts,
  queries.ts               # catalog domain (stores list+detail/categories/products/
                           #   carousels/promotions) — the original, read-only surface
  shared.ts                # small cross-domain primitives: WireSaleType, ReceiptItem,
                           #   CartItemChange (used by both checkout/ and orders/)
  cart/
    models.ts  keys.ts  queries.ts  mutations.ts
  checkout/
    models.ts  keys.ts  queries.ts  mutations.ts
  orders/
    models.ts  keys.ts  queries.ts  mutations.ts
  users/                   # registration, sign-in, OTP, profile, settings, introspect
    models.ts  keys.ts  queries.ts  mutations.ts
  aiPicker/                # GET-only — no mutations.ts
    models.ts  keys.ts  queries.ts
```

The types in `models.ts` are written by hand to cover only what the demo uses.
For the full API, run `npm run gen:api`: it writes `src/core/api/schema.d.ts`,
which Git ignores and the app does not import.

Each domain follows the same shape: `models.ts` (hand-curated request/
response types), `keys.ts` (TanStack Query key factory), `queries.ts`
(`useQuery`/`useInfiniteQuery` reads), `mutations.ts` (`useMutation`
writes). Import a domain's hooks from its own folder
(`@core/api/cart/mutations`, `@core/api/orders/queries`, …) rather than
reaching into another domain's files.

The demo uses email OTP for sign-in. `client.ts` attaches
`Authorization: Bearer <token>` whenever `store/auth.ts` has a shopper token.
This is separate from the API key. See [Cart status](docs/API.md#cart-status)
for how the guest cart transfers on sign-in.

## Out of scope

- Collecting payment details in the storefront (payment is hosted externally)
- Editing account profile/settings and password-based sign-in
- Delivery (the demo supports pickup only), reviews, wishlist, ratings
- Production-grade SEO, analytics, accessibility audit
