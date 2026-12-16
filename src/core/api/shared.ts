import type { SaleType } from "./models";

/**
 * Wire-level sale type — lowercase, as sent/received in JSON request/response bodies.
 * Distinct from the app-level `SaleType` (PascalCase), which today is only ever a query-param
 * value (`.toLowerCase()`'d at the call site in queries.ts). Cart/checkout/order bodies carry
 * this lowercase form directly in JSON, so it gets its own type instead of reusing `SaleType`.
 */
export type WireSaleType = "medical" | "recreational";

export function toWireSaleType(saleType: SaleType): WireSaleType {
  return saleType.toLowerCase() as WireSaleType;
}

/** Preformatted receipt line, shared by checkout (`CheckoutReceipt`) and orders (`OrderReceipt`). */
export type ReceiptLine = { type: "item"; title: string; value: string };
export type ReceiptGroup = { type: "group"; items: ReceiptLine[]; title: string; value: string };
export type ReceiptItem = ReceiptLine | ReceiptGroup;

/**
 * A cart item changed since it was last seen (price or quantity shift), surfaced both on
 * checkout responses and on `POST /orders`'s `cartChanged` outcome. Always render as a real
 * review/retry UI, never as a generic error.
 */
export type CartItemChange = {
  purchaseKey: string;
  price?: { previous?: number | null; current?: number | null } | null;
  qty?: { previous?: number | null; current?: number | null } | null;
  variant: { variantName: string; name: string; images: string[] };
};
