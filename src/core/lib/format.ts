const fmtCache = new Map<string, Intl.NumberFormat>();

function getMoneyFormatter(currency: string) {
  const key = `money-${currency}`;
  let fmt = fmtCache.get(key);
  if (!fmt) {
    fmt = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    fmtCache.set(key, fmt);
  }
  return fmt;
}

export function formatMoney(amount: number, currency = "USD"): string {
  return getMoneyFormatter(currency).format(amount);
}

export function formatStock(quantity: number, unit?: string | null): string {
  const u = unit ? ` ${unit}` : "";
  return `${quantity.toLocaleString("en-US")}${u}`;
}

export function formatPercent(value: number, fractionDigits = 1): string {
  return `${value.toFixed(fractionDigits)}%`;
}

/**
 * "3.5g", "100 mg × 30 ct", "—" — compact one-liner for the cart-line
 * meta strip. The PDP itemSize fields are nullable in the schema, so
 * an undefined package collapses to undefined and the caller can
 * decide whether to render anything at all.
 */
export function formatPackageSize(pkg?: {
  itemSize?: { value: number; uom?: string } | null;
  itemsCount?: number | null;
} | null): string | undefined {
  const itemSize = pkg?.itemSize;
  if (!itemSize || !Number.isFinite(itemSize.value)) return undefined;
  const unit = itemSize.uom?.trim();
  const base = `${itemSize.value}${unit ? ` ${unit}` : ""}`;
  const count = pkg?.itemsCount ?? 1;
  return count > 1 ? `${base} × ${count}` : base;
}

export function joinNonEmpty(
  parts: (string | null | undefined | false)[],
  separator = " · ",
): string {
  return parts.filter(Boolean).join(separator);
}

function formatTimeOfDay(hhmmss?: string): string | null {
  if (!hhmmss) return null;
  const [h, m] = hhmmss.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

/**
 * "Wed, Sep 17 · 6:30 AM–11:00 AM" — a pickup/delivery time window's date + interval. Falls back
 * to just the date if `interval.from`/`to` are missing. Shared by checkout's `TimeWindow`
 * (checkout/models.ts) and the structurally identical `OrderTimeWindow` (orders/models.ts) used
 * on a placed order — same `{date, interval: {from, to}}` shape on both.
 */
export function formatTimeWindow(w: { date: string; interval: { from?: string; to?: string } }): string {
  const date = new Date(`${w.date}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const from = formatTimeOfDay(w.interval.from);
  const to = formatTimeOfDay(w.interval.to);
  return from && to ? `${date} · ${from}–${to}` : date;
}
