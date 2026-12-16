import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { ArrowUpRight, Plus, X } from "lucide-react";
import { useProduct } from "@core/api/queries";
import { useCartActions } from "@core/api/cart/useCartActions";
import { useServerCartView } from "@core/api/cart/useServerCartView";
import { useScope } from "@core/store/scope";
import { usePreview } from "@bold/store/preview";
import { Drawer } from "@bold/components/ui/Drawer";
import { Skeleton } from "@bold/components/ui/Skeleton";
import { Price } from "@bold/components/ui/Price";
import { Counter } from "@core/motion/Counter";
import { productImage } from "@core/lib/images";
import { formatStock } from "@core/lib/format";
import {
  DEFAULT_CURRENCY,
  imageUrl,
  variantPricing,
  type ImageRef,
  type ProductCompoundsModel,
} from "@core/api/models";
import { cn } from "@core/lib/cn";

const FRAME =
  "bg-[image:var(--frame-ink-soft)]";

export function PdpPreview() {
  const productId = usePreview((s) => s.productId);
  const close = usePreview((s) => s.close);
  return (
    <Drawer
      open={productId !== null}
      onClose={close}
      side="right"
      width="640px"
      ariaLabel="Product preview"
    >
      {productId && <PreviewBody productId={productId} onClose={close} />}
    </Drawer>
  );
}

function PreviewBody({
  productId,
  onClose,
}: {
  productId: string;
  onClose: () => void;
}) {
  const saleType = useScope((s) => s.saleType);
  const { data, isPending } = useProduct(productId, saleType);
  const product = data?.product;
  const variants = product?.variants ?? [];
  const [activeVariantId, setActiveVariantId] = useState<string | null>(null);
  const activeVariant = useMemo(
    () =>
      variants.find((v) => v.id === activeVariantId) ?? variants[0] ?? null,
    [variants, activeVariantId],
  );
  const activePricing = variantPricing(activeVariant);
  useEffect(() => {
    setActiveVariantId(null);
  }, [productId]);

  const { addItem } = useCartActions();
  const { items: cartItems } = useServerCartView();

  if (isPending || !product) {
    return (
      <div className="flex flex-col h-full">
        <header className="px-7 pt-7 pb-5 flex items-center justify-between border-b border-ink-700">
          <p className="text-mono text-[12px] text-acid animate-[acid-flicker_1.2s_ease-in-out_infinite]">
            ▶ LOADING
          </p>
          <button
            onClick={onClose}
            aria-label="Close"
            className="h-10 w-10 grid place-items-center border border-ink-700 hover:border-acid hover:text-acid transition-colors"
            data-cursor="hover"
          >
            <X className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </header>
        <div className="px-7 py-6 space-y-4">
          <Skeleton className="aspect-square" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    );
  }

  const stockQty = activeVariant?.stock?.quantity ?? 0;
  const compoundRows = flattenCompounds(activeVariant?.compounds);
  const cover =
    activeVariant?.images?.length
      ? activeVariant.images
      : product.images;

  const cartQty =
    (activeVariant &&
      cartItems.find((i) => i.purchaseKey === activeVariant.purchaseKey)?.quantity) ||
    0;

  function addToCart() {
    if (!activeVariant || !activePricing) return;
    addItem(activeVariant.purchaseKey, 1, cartQty);
  }

  return (
    <div className="flex flex-col h-full">
      <header className="px-7 pt-7 pb-5 flex items-start justify-between border-b border-ink-700 bg-ink-950 sticky top-0 z-10">
        <div className="min-w-0">
          <p className="text-mono text-[12px] text-acid">
            ▶ ITEM {String(product.id).padStart(4, "0")}
            {product.attributes?.category?.name && (
              <span className="text-stone-400">
                {" / "}
                {product.attributes.category.name.toUpperCase()}
              </span>
            )}
          </p>
          <p className="text-mono text-[12px] text-stone-500 mt-1">
            {product.attributes?.brand?.name?.toUpperCase() ?? "SWEED"}
          </p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close"
          className="shrink-0 h-10 w-10 grid place-items-center border border-ink-700 hover:border-acid hover:text-acid transition-colors"
          data-cursor="hover"
        >
          <X className="h-4 w-4" strokeWidth={1.6} />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-7 py-6 space-y-7 [scrollbar-width:thin]">
        <PreviewGallery key={activeVariant?.id ?? "default"} images={cover} />

        <div>
          <h1 className="font-display font-black uppercase italic tracking-[-0.025em] text-3xl md:text-5xl leading-[0.92] text-bone-50">
            {product.name}
          </h1>
          {activeVariant && activePricing && (
            <div className="mt-4 flex items-baseline gap-3">
              <Price
                base={activePricing.base}
                sale={activePricing.sale ?? undefined}
                currency={DEFAULT_CURRENCY}
                size="lg"
                className="text-bone-50"
              />
              {activeVariant.promotionIds &&
                activeVariant.promotionIds.length > 0 && (
                  <span className="text-mono text-[12px] px-2 py-1 bg-acid text-ink-950">
                    ON OFFER
                  </span>
                )}
            </div>
          )}
        </div>

        {variants.length > 1 && (
          <div>
            <p className="text-mono text-[12px] text-acid mb-2">▶ VARIANT</p>
            <div className="flex flex-wrap gap-2">
              {variants.map((v) => {
                const active = v.id === (activeVariant?.id ?? null);
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setActiveVariantId(v.id)}
                    data-cursor="hover"
                    className={cn(
                      "h-10 px-4 text-mono text-[12px] border transition-colors",
                      active
                        ? "bg-acid text-ink-950 border-acid"
                        : "bg-ink-900 text-bone-50 border-ink-700 hover:border-acid",
                    )}
                  >
                    {v.name ?? "Variant"}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeVariant && (
          <p className="text-mono text-sm">
            {stockQty > 0 ? (
              <span className="text-bone-50/85">
                <span className="text-acid">▶</span> IN STOCK ·{" "}
                {formatStock(stockQty, activeVariant.stock?.uom ?? undefined)}
              </span>
            ) : (
              <span className="text-scarlet">◼ SOLD OUT</span>
            )}
          </p>
        )}

        {product.description && (
          <div className="border-t border-ink-700 pt-5">
            <p className="text-mono text-[12px] text-acid mb-2">▶ ABOUT</p>
            <p className="text-bone-50/85 leading-relaxed">
              {product.description}
            </p>
          </div>
        )}

        {compoundRows.length > 0 && (
          <div className="border-t border-ink-700 pt-5">
            <p className="text-mono text-[12px] text-acid mb-3">▶ LAB</p>
            <div className="space-y-3">
              {compoundRows.map((c, i) => (
                <CompoundBar
                  key={`${c.label}-${i}`}
                  row={c}
                  max={Math.max(...compoundRows.map((r) => r.value))}
                />
              ))}
            </div>
          </div>
        )}

        <Link
          to={`/demo/bold/products/${product.id}`}
          onClick={onClose}
          className="inline-flex items-center gap-2 text-mono text-[12px] text-stone-400 hover:text-acid transition-colors"
        >
          <span className="kinetic-spaced">FULL PAGE</span>
          <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} />
        </Link>
      </div>

      <footer className="px-7 py-5 border-t border-ink-700 bg-ink-950">
        <button
          onClick={addToCart}
          disabled={!activePricing || stockQty <= 0}
          data-cursor="hover"
          className="group flex items-center justify-between gap-3 h-14 px-6 bg-acid text-ink-950 hover:bg-bone-50 disabled:opacity-30 disabled:hover:bg-acid transition-colors text-mono text-sm w-full"
        >
          <span className="kinetic-spaced">ADD TO BAG</span>
          <Plus
            className="h-4 w-4 group-hover:rotate-90 transition-transform duration-500"
            strokeWidth={2}
          />
        </button>
      </footer>
    </div>
  );
}

function PreviewGallery({ images = [] }: { images?: ImageRef[] }) {
  const [active, setActive] = useState(0);
  const main = imageUrl(images[active]) ?? productImage(images);
  const list = images.length > 0 ? images : [{ source: main } as ImageRef];

  return (
    <div className="space-y-3">
      <motion.div
        key={active}
        initial={{ opacity: 0, scale: 0.99 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "relative aspect-square overflow-hidden border border-ink-700 p-8",
          FRAME,
        )}
      >
        <img
          src={main}
          alt=""
          className="w-full h-full object-contain"
          style={{
            filter:
              "drop-shadow(0 0 40px rgb(168 255 54 / 0.08)) drop-shadow(0 0 20px rgb(0 0 0 / 0.6))",
          }}
        />
      </motion.div>
      {list.length > 1 && (
        <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {list.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              data-cursor="hover"
              className={cn(
                "h-16 w-16 shrink-0 border-2 overflow-hidden transition-colors p-2",
                FRAME,
                active === i ? "border-acid" : "border-ink-700",
              )}
            >
              <img
                src={imageUrl(img)}
                alt=""
                className="w-full h-full object-contain"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

type RawCompound = {
  label?: string;
  type?: string;
  name?: string;
  values?: number[];
  value?: number;
  uom?: string;
  unit?: string;
};

function flattenCompounds(c?: ProductCompoundsModel) {
  if (!c) return [];
  const rows: { label: string; value: number; unit: string }[] = [];
  for (const group of ["thc", "cbd"] as const) {
    for (const raw of (c[group] ?? []) as RawCompound[]) {
      const label = raw.label ?? raw.type ?? raw.name ?? group.toUpperCase();
      const value =
        typeof raw.value === "number"
          ? raw.value
          : Math.max(...(raw.values ?? [0]));
      if (!value) continue;
      rows.push({ label, value, unit: raw.uom ?? raw.unit ?? "%" });
    }
  }
  return rows;
}

function CompoundBar({
  row,
  max,
}: {
  row: { label: string; value: number; unit: string };
  max: number;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between text-mono text-[12px]">
        <span className="text-stone-400">{row.label.toUpperCase()}</span>
        <Counter
          value={`${row.value}${row.unit ? ` ${row.unit}` : ""}`}
          duration={1.2}
          className="text-bone-50 tabular-nums"
        />
      </div>
      <div className="relative h-1 bg-ink-700 mt-1.5 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${Math.min(100, (row.value / max) * 100)}%` }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
          className="absolute left-0 top-0 h-full bg-acid"
        />
      </div>
    </div>
  );
}
