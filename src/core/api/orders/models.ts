import type { CartItemChange, ReceiptItem, WireSaleType } from "../shared";

export type CreateOrderRequest = { cartId: string };

export type CreateOrderCreatedResponse = { type: "orderCreated"; orderId: string };
export type CreateOrderCartChangedResponse = { type: "cartChanged"; itemChanges: CartItemChange[] };
export type CreateOrderResponse = CreateOrderCreatedResponse | CreateOrderCartChangedResponse;

export function isOrderCreated(r: CreateOrderResponse): r is CreateOrderCreatedResponse {
  return r.type === "orderCreated";
}

export type CreateOrderPaymentLinkRequest = { redirectUrl: string };
export type CreateOrderPaymentLinkResponse = { paymentLink: string };

export type OrderStatusType =
  | "placed"
  | "packing"
  | "packed"
  | "actionRequired"
  | "readyForPickup"
  | "outForDelivery"
  | "onTheWay"
  | "pickedUp"
  | "delivered"
  | "cancelled";

export type OrderStatus = { type: OrderStatusType; reason?: string | null };

export type OrderTimeWindow = {
  id: string;
  date: string;
  // Matches checkout time windows: `from` and `to` use HH:mm:ss.
  interval: { from?: string; to?: string };
  isAsap: boolean;
};

export type OrderDeliveryMethod =
  | { type: "pickup"; pickupType: string; store: { id: string } }
  | {
      type: "delivery";
      location: {
        address: string;
        coordinates: { latitude: number; longitude: number };
        secondaryAddress?: string | null;
      };
    }
  | { type: "collectionPoint"; collectionPoint: { id: string } };

export type OrderTimeTracking = {
  createdAt: string;
  finishedAt?: string | null;
  estimatedAt?: string | null;
  expiredAt?: string | null;
};

/** Order-history list entry (`GET /orders`) — lighter than the single-order detail shape below. */
export type OrderListItemModel = {
  id: string;
  number: string;
  status: OrderStatus;
  deliveryMethod: OrderDeliveryMethod;
  priceTotal: number;
  itemsQuantity: number;
  timeWindow?: OrderTimeWindow | null;
  timeTracking: OrderTimeTracking;
};

export type GetOrdersResponse = { totalItems: number; items: OrderListItemModel[] };

export type OrderItemModel = { purchaseKey: string; variantId: string; quantity: number };

export type OrderPaymentMethodType =
  | "payOnSite" | "cash" | "debitCard" | "canPay" | "aeropay" | "giftCard" | "oneCloud"
  | "topNotch" | "mmap" | "kindTap" | "tfi" | "stronghold" | "birchmount" | "spendr" | "atm"
  | "crypto" | "wedge";

export type OrderPaymentTransactionStatus = "pending" | "rejected" | "completed";

/**
 * Order-level payment status — distinct from `transaction.status` above (that's the individual
 * online-payment attempt; this is the order's overall paid/unpaid state, e.g. still `notPaid` for
 * a payOnSite order with no transaction at all).
 */
export type OrderPaymentStatus = "notPaid" | "authorized" | "paid";

/** Absent only when the order carries a payment method this API doesn't expose (reads as `payOnSite` then). */
export type OrderPaymentModel = {
  methodType: OrderPaymentMethodType;
  status: OrderPaymentStatus;
  /** Authoritative "does this order still need an online payment" signal — see OrderPage.tsx. */
  isOnlinePaymentAvailable: boolean;
  transaction?: { id: string; status: OrderPaymentTransactionStatus } | null;
};

export type OrderReceiptModel = { total: number; items: ReceiptItem[] };

/** Single-order detail (`GET /orders/{orderId}`) — richer than the list entry above. */
export type OrderModel = {
  id: string;
  number: string;
  status: OrderStatus;
  deliveryMethod: OrderDeliveryMethod;
  timeWindow?: OrderTimeWindow | null;
  timeTracking: OrderTimeTracking;
  saleType: WireSaleType;
  items: OrderItemModel[];
  receipt: OrderReceiptModel;
  payment?: OrderPaymentModel | null;
};

export type GetOrderResponse = { order: OrderModel };
