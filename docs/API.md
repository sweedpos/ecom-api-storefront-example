# API integration

Both themes use the same [Sweed eCommerce API client](../src/core/api/client.ts).
For local setup, see [Getting started](../README.md#getting-started).

## Auth

The browser sends your publishable `pk_*` key in the `X-API-KEY` header on every
request. Set it as `VITE_API_KEY` in `.env.local`.

The shopper's session is separate. [Sign-in](../src/core/api/users/mutations.ts)
uses `POST /users/send-otp` followed by `POST /users/sign-in` with the email
code. New shoppers complete registration with `POST /users`. The browser
sends `Authorization: Bearer <token>` when a token is available.

## Connection

- Vite dev and preview proxy: `/api/* → ${VITE_API_TARGET}` ([vite.config.ts](../vite.config.ts))
- Default target: `https://api-demo.sweedpos.com/ecom`
- [Public API docs](https://solutions.sweedpos.com/ecom/showcase/) · [API reference](https://api-demo.sweedpos.com/docs/#ecom-api-v2)

Paths below are relative to `/v2/stores/{storeId}`. Store IDs are opaque strings.
For example, a browser request to `/api/v2/stores/{storeId}/products` reaches
`https://api-demo.sweedpos.com/ecom/v2/stores/{storeId}/products` with the
same query parameters. `GET /v2/stores` lists stores without a store ID.

## Catalog

| Endpoint                           | Hook                  | Use |
| ---------------------------------- | --------------------- | --- |
| `GET /`                            | `useStore`            | branding, contacts, location |
| `GET /categories`                  | `useCategories`       | nested categories with filters |
| `GET /categories/{id}`             | `useCategory`         | category detail + children + filters |
| `GET /products`                    | `useProducts`         | catalog: search, sort, paginate |
| `GET /products` (infinite)         | `useInfiniteProducts` | infinite-scroll catalog |
| `GET /products/{id}`               | `useProduct`          | PDP — full variant + compounds |
| `GET /carousels`                   | `useCarousels`        | curated lanes index |
| `GET /carousels/{id}`              | `useCarousel`         | single carousel with products |
| `GET /promotions`                  | `usePromotions`       | active offers index |
| `GET /promotions/{id}`             | `usePromotion`        | offer detail + included products |

[Catalog hooks](../src/core/api/queries.ts) send `Scope.SaleType` as
`recreational` or `medical`. Pagination uses `Pagination.Page` and
`Pagination.PageSize`. Product filter keys come back in the response's
`filters` field; pass them back as `Filters.<key>=value`.

## Cart status

The bag is a server cart. The browser stores a cart ID, not a copy of the
items. See [cart hooks](../src/core/api/cart/).

| Endpoint                        | Hook                  | Use |
| -------------------------------- | --------------------- | --- |
| `POST /carts`                    | `useCreateCart`        | create on first guest add or resolve the signed-in cart |
| `GET /carts/{id}`                | `useCartQuery`         | cart + relations, read via `useServerCartView` |
| `PATCH /carts/{id}/items`        | `useUpdateCartItems`   | quantity deltas (add/increment/decrement/remove) |
| `PUT /carts/{id}/settings`       | `useUpdateCartSettings`| sale-type toggle → `useSaleTypeSync` |
| `PUT /carts/current`             | `useTransferCart`      | merge the anonymous cart on sign-in |

**Quantities and prices.** The initial `POST` takes a quantity. Subsequent
item updates take `quantityDelta`, not the desired total. If the outcome of
a write is uncertain, refetch the cart before retrying to avoid applying the
delta twice. `prices.base` and `prices.discounted` are **line totals**:
if two units cost 196, [useServerCartView](../src/core/api/cart/useServerCartView.ts)
divides by two to display a unit price of 98.

**Sign-in with a guest cart.** [useServerCartSync](../src/core/api/useServerCartSync.ts)
resolves the account cart, then sends `PUT /carts/current` with
`{ sourceCartId: anonymousCartId, mode: "merge" }`. While the merge is in
progress, `cartId` is temporarily `null`. Both themes wait rather than
showing an empty bag or redirecting away from checkout. On success, the
cart ID becomes `"current"`. Guest pickup and payment selections can
replace the account's previous selections during the merge.

## Checkout status

Both `/demo/light/checkout` and `/demo/bold/checkout` use the same
[checkout hooks](../src/core/api/checkout/).

| Endpoint                      | Hook               | Use |
| ------------------------------ | ------------------- | --- |
| `GET /carts/{id}/checkout`     | `useCheckout`        | available options, current settings, receipt, loyalty |
| `PATCH /carts/{id}/checkout`   | `useUpdateCheckout`  | settings for each step and guest data for anonymous checkouts |

`CheckoutPage` builds each update from the previous response, not just the
fields on the current screen. The checkout query refetches in the background,
so reading its cache before the refetch finishes can send stale settings.

- **Pickup:** `settings.deliveryMethod` uses `{ type: "pickup", pickupType }`.
  Take `pickupType` from `options.deliveryMethods.items`, excluding `"delivery"`.
  See [checkout models](../src/core/api/checkout/models.ts).
- **Time windows:** a slot ID can repeat on different dates. Identify a slot
  by `(id, date)`. If `options.timeWindows.items` is empty, show the ASAP
  message instead of a slot picker.
- **Receipt:** `receipt.deliveryThresholds.amountLeftForMinOrder` gives the
  amount remaining to meet the minimum order when provided.
- **Guest checkout:** omit `loyaltyPoints` entirely, even if the value is
  `null`. [buildCheckoutUpdate](../src/core/api/checkout/helpers.ts) handles this.
- **Signed-in checkout:** `loyaltyPoints: null` keeps the points already applied
  to the cart. To stop redeeming points, send `0`, as the “None” option does.

## Orders and hosted payment

1. **Place order** checks the cart's `checkoutAvailability` and calls
   `POST /orders` with `{ cartId }`. If the API reports cart changes instead
   of an order ID, the UI shows the changes for review.
2. On success, the storefront clears the submitted cart pointer and opens
   the order page (`GET /orders/{id}`). Signed-in shoppers can also view
   their history (`GET /orders`). See [order queries](../src/core/api/orders/queries.ts).
3. When online payment is available and the order is neither paid nor awaiting
   confirmation, **Pay now** requests `POST /orders/{id}/payment-link` with
   the current page as `redirectUrl`. The browser navigates to the returned
   `paymentLink`. The order page polls while the transaction is pending.
   See [order mutations](../src/core/api/orders/mutations.ts).

## Types

The demo uses hand-written `models.ts` files in [the API layer](../src/core/api/)
that cover only what it needs. For example:

| Response shape | How the demo handles it |
| --- | --- |
| `strain.prevalence` can be a string or `{id, name}` | `prevalenceName` resolves both shapes |
| `relations.strains` is empty | The AI Picker skips the strain filter |
| No promotions are available | The Light theme's `MegaMenu` renders a `FeaturedFallback` tile |
| Store hours and fulfillment details | `StoresPage` displays representative demo values |
| `totalItems` is at the top level | `useInfiniteProducts` reads `last.totalItems` for pagination |

To generate reference types for the full API:

```bash
npm run gen:api
```

The script in [package.json](../package.json) reads
`https://api-demo.sweedpos.com/ecom/openapi/v2.json` regardless of
`VITE_API_TARGET` and writes `src/core/api/schema.d.ts`. Git ignores this file,
and the app does not import it.

## Env variables

See [.env.example](../.env.example) and [deployment notes](../README.md#environment).

| Variable | Example | Purpose |
| --- | --- | --- |
| `VITE_STORE_ID` | `your-store-id` | Replace with a store ID from `GET /v2/stores` |
| `VITE_DEFAULT_SALE_TYPE` | `Recreational` | Initial sale type (`Recreational` or `Medical`) |
| `VITE_API_TARGET` | `https://api-demo.sweedpos.com/ecom` | Optional; where the Vite servers forward `/api` |
| `VITE_API_KEY` | empty | Required; publishable `pk_*` key sent as `X-API-KEY` |

## Adding a new endpoint

1. Check the API reference and add request/response types to the domain's `models.ts`.
2. For a read, add a query key in `keys.ts` and a hook in `queries.ts`.
   For example, `apiGet<ResponseType>(storePath("/path"), query)` takes the
   query parameters directly. See [catalog queries](../src/core/api/queries.ts).
3. For a write, add a hook in `mutations.ts` and invalidate affected queries.
4. Import the hook in each theme that needs it.
