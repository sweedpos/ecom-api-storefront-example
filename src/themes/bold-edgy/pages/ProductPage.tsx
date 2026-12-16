import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { motion } from "framer-motion";
import { Plus, Minus, Trash2, ArrowUpRight } from "lucide-react";
import { useProduct } from "@core/api/queries";
import { useCartActions } from "@core/api/cart/useCartActions";
import { useServerCartView } from "@core/api/cart/useServerCartView";
import { useScope } from "@core/store/scope";
import { Counter } from "@core/motion/Counter";
import { Skeleton } from "@bold/components/ui/Skeleton";
import { Price } from "@bold/components/ui/Price";
import { LinkedPromotions } from "@bold/components/pdp/LinkedPromotions";
import { productImage } from "@core/lib/images";
import { formatStock } from "@core/lib/format";
import {
  DEFAULT_CURRENCY,
  imageUrl,
  variantPricing,
  type ImageRef,
  type ProductCompoundsModel,
  type ProductDetailsAttributesModel,
  type ProductVariantDetailsModel,
} from "@core/api/models";
import { cn } from "@core/lib/cn";

export default function ProductPage() {
  const { productId = "" } = useParams();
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
    if (variants.length > 0 && activeVariantId === null) {
      setActiveVariantId(variants[0].id);
    }
  }, [variants, activeVariantId]);

  const { addItem, setQuantity, removeItem, isCreatingCart } = useCartActions();
  const { items: cartItems, pendingAdds } = useServerCartView();

  if (isPending) return <PdpSkeleton />;
  if (!product) return null;

  // Falls back to the optimistic pending-add quantity while there's no cache entry yet for this
  // item (see usePendingCartAdds) — otherwise "Add to bag" would sit unchanged until the real
  // request (and, for a brand-new cart, its follow-up GET) completes, instead of flipping to the
  // stepper immediately.
  const cartQty =
    (activeVariant &&
      cartItems.find((i) => i.purchaseKey === activeVariant.purchaseKey)?.quantity) ||
    (activeVariant ? (pendingAdds[activeVariant.purchaseKey] ?? 0) : 0);

  function addToCart() {
    if (!activeVariant || !activePricing || !product) return;
    addItem(activeVariant.purchaseKey, 1, cartQty);
  }

  function increment() {
    if (!activeVariant) return;
    if (cartQty === 0) {
      addToCart();
      return;
    }
    setQuantity(activeVariant.purchaseKey, cartQty, cartQty + 1);
  }

  function decrement() {
    if (!activeVariant || cartQty === 0) return;
    if (cartQty <= 1) {
      removeItem(activeVariant.purchaseKey, cartQty);
      return;
    }
    setQuantity(activeVariant.purchaseKey, cartQty, cartQty - 1);
  }

  function removeFromBag() {
    if (!activeVariant || cartQty === 0) return;
    removeItem(activeVariant.purchaseKey, cartQty);
  }

  const stockQty = activeVariant?.stock?.quantity ?? 0;
  const compoundRows = flattenCompounds(activeVariant?.compounds);
  const hasCompounds = compoundRows.length > 0;
  const terpenes = (activeVariant?.compounds?.terpenes ?? []) as RawCompound[];
  const hasTerpenes = terpenes.length > 0;
  const hasDocs = (activeVariant?.documents?.length ?? 0) > 0;
  const hasAttrs = product.attributes
    ? Object.values(product.attributes).some((v) =>
        Array.isArray(v) ? v.length > 0 : Boolean(v),
      )
    : false;

  return (
    <article className="bg-ink-950 text-bone-50">
      <nav className="container-max pt-12 text-mono text-[12px] text-stone-400 flex items-center gap-3 flex-wrap">
        <Link to="/demo/bold/products" className="hover:text-acid">ALL PRODUCTS</Link>
        {product.attributes?.category?.id && (
          <>
            <span className="text-acid">/</span>
            <Link
              to={`/demo/bold/categories/${product.attributes.category.id}`}
              className="hover:text-acid uppercase"
            >
              {product.attributes.category.name}
            </Link>
          </>
        )}
        <span className="text-acid">/</span>
        <span className="text-bone-50 uppercase">{product.name}</span>
      </nav>

      <section className="container-max py-12 grid grid-cols-1 md:grid-cols-12 gap-x-12 gap-y-10">
        <div className="md:col-span-7 md:sticky md:top-32 self-start">
          <BoldGallery
            key={activeVariant?.id ?? "default"}
            images={
              activeVariant?.images?.length
                ? activeVariant.images
                : product.images
            }
          />
        </div>

        <div className="md:col-span-5 space-y-7 flex flex-col">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-mono text-[12px] text-stone-400">
            <span className="text-acid">{String(product.id).padStart(4, "0")}</span>
            {product.attributes?.brand?.name && (
              <>
                <span aria-hidden>·</span>
                <span>{product.attributes.brand.name}</span>
              </>
            )}
            {product.attributes?.category?.name && (
              <>
                <span aria-hidden>·</span>
                <span>{product.attributes.category.name}</span>
              </>
            )}
          </div>

          <h1 className="font-display font-black uppercase italic tracking-[-0.025em] text-4xl md:text-6xl leading-[0.92] text-bone-50">
            {product.name}
          </h1>

          {activeVariant && activePricing && (
            <div className="flex items-baseline gap-4">
              <Price
                base={activePricing.base}
                sale={activePricing.sale ?? undefined}
                currency={DEFAULT_CURRENCY}
                size="xl"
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

          <BoldVariantSelector
            variants={variants}
            activeId={activeVariant?.id ?? null}
            onChange={setActiveVariantId}
          />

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

          {cartQty > 0 ? (
            <div className="flex items-stretch h-14 bg-acid text-ink-950 w-full">
              <button
                type="button"
                onClick={decrement}
                disabled={isCreatingCart}
                aria-label="Decrease quantity"
                data-cursor="hover"
                className="w-14 shrink-0 grid place-items-center hover:bg-bone-50 transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <Minus className="h-4 w-4" strokeWidth={2} />
              </button>
              <span className="flex-1 grid place-items-center text-mono text-sm tabular-nums">
                {cartQty}
              </span>
              <button
                type="button"
                onClick={increment}
                disabled={isCreatingCart || cartQty >= stockQty}
                aria-label="Increase quantity"
                data-cursor="hover"
                className="w-14 shrink-0 grid place-items-center hover:bg-bone-50 transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <Plus className="h-4 w-4" strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={removeFromBag}
                disabled={isCreatingCart}
                aria-label="Remove from bag"
                data-cursor="hover"
                className="w-14 shrink-0 grid place-items-center border-l border-ink-950/20 hover:bg-bone-50 transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <Trash2 className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>
          ) : (
            <button
              onClick={addToCart}
              disabled={!activePricing || stockQty <= 0 || isCreatingCart}
              data-cursor="hover"
              className="group inline-flex items-center justify-between gap-4 h-14 px-6 bg-acid text-ink-950 hover:bg-bone-50 disabled:opacity-30 disabled:hover:bg-acid transition-colors text-mono text-sm w-full"
            >
              <span className="kinetic-spaced">ADD TO BAG</span>
              <Plus className="h-4 w-4 group-hover:rotate-90 transition-transform duration-500" strokeWidth={2} />
            </button>
          )}

          {activeVariant?.package?.itemSize && (
            <p className="text-mono text-[12px] text-stone-400">
              <span className="text-acid">PKG</span> · {activeVariant.package.itemSize.value}
              {activeVariant.package.itemSize.uom ?? ""} ·{" "}
              {activeVariant.package.itemsCount ?? 1} per pack
            </p>
          )}

          <LinkedPromotions
            variantPromotionIds={activeVariant?.promotionIds}
            relations={data?.relations}
          />
        </div>
      </section>

      {product.description && (
        <PdpSection title="What it is">
          <p className="text-bone-50/85 leading-relaxed text-lg max-w-3xl">
            {product.description}
          </p>
        </PdpSection>
      )}

      {(hasCompounds || hasTerpenes) && (
        <PdpSection title="Lab profile">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
            {hasCompounds && (
              <div className="md:col-span-7 space-y-4">
                <p className="text-mono text-[12px] text-acid">▶ CANNABINOIDS</p>
                {compoundRows.map((c, i) => (
                  <CompoundBar
                    key={`${c.label}-${i}`}
                    row={c}
                    max={Math.max(...compoundRows.map((r) => r.value))}
                  />
                ))}
              </div>
            )}
            {hasTerpenes && (
              <div className="md:col-span-5 space-y-4">
                <p className="text-mono text-[12px] text-acid">▶ TERPENES</p>
                <ul className="flex flex-wrap gap-2">
                  {terpenes.map((rawT, i) => {
                    const t = rawT as RawCompound;
                    const label = t.label ?? t.type ?? t.name ?? "Terpene";
                    const value =
                      typeof t.value === "number" ? t.value : t.values?.[0] ?? 0;
                    const unit = t.uom ?? t.unit ?? "%";
                    return (
                      <span
                        key={`${label}-${i}`}
                        className="text-mono text-[12px] px-3 py-1.5 border border-ink-700 text-bone-50/85"
                      >
                        {label} · {value}
                        {unit ? ` ${unit}` : ""}
                      </span>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </PdpSection>
      )}

      {hasAttrs && (
        <PdpSection title="Profile & origin">
          <BoldAttributes attributes={product.attributes} />
        </PdpSection>
      )}

      {hasDocs && (
        <PdpSection title="Documents · COA">
          <ul className="flex flex-wrap gap-3">
            {(activeVariant!.documents ?? []).map((d) => {
              const href = d.url ?? d.source ?? "#";
              return (
                <li key={d.id}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="hover"
                    className="group inline-flex items-center gap-3 px-4 h-12 border border-ink-700 hover:border-acid bg-ink-900 text-mono text-sm text-bone-50 hover:text-acid transition-colors"
                  >
                    <span className="text-acid">▼</span>
                    {d.name}
                    <ArrowUpRight className="h-3 w-3 ml-auto group-hover:rotate-45 transition-transform duration-500" strokeWidth={1.6} />
                  </a>
                </li>
              );
            })}
          </ul>
        </PdpSection>
      )}

      {data?.relations?.related && data.relations.related.length > 0 && (
        <PdpSection title="Related cultivars">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {data.relations.related.slice(0, 4).map((p) => (
              <Link
                key={p.id}
                to={`/demo/bold/products/${p.id}`}
                data-cursor="hover"
                className="group block bg-ink-900 border border-ink-700 hover:border-acid p-5 transition-colors"
              >
                <div className="aspect-square bg-[image:var(--frame-ink)] border border-ink-700 mb-4 overflow-hidden">
                  {imageUrl(p.images?.[0]) && (
                    <img
                      src={imageUrl(p.images?.[0])}
                      alt={p.name}
                      loading="lazy"
                      className="w-full h-full object-contain p-3"
                    />
                  )}
                </div>
                <p className="text-mono text-[12px] text-acid mb-1">
                  {String(p.id).padStart(4, "0")}
                </p>
                <p className="font-display italic font-extrabold text-xl leading-tight line-clamp-2 group-hover:text-acid transition-colors">
                  {p.name}
                </p>
              </Link>
            ))}
          </div>
        </PdpSection>
      )}
    </article>
  );
}

function PdpSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-ink-700">
      <div className="container-max py-20 md:py-28 grid grid-cols-1 md:grid-cols-12 gap-x-12 gap-y-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="md:col-span-3"
        >
          <h2 className="font-display font-black uppercase italic tracking-[-0.02em] text-3xl md:text-4xl leading-[0.95]">
            {title}
          </h2>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="md:col-span-9"
        >
          {children}
        </motion.div>
      </div>
    </section>
  );
}

const FRAME_BG =
  "bg-[image:var(--frame-ink-soft)]";

function BoldGallery({ images = [] }: { images?: ImageRef[] }) {
  const [active, setActive] = useState(0);
  const main = imageUrl(images[active]) ?? productImage(images);
  const list = images.length > 0 ? images : [{ source: main } as ImageRef];

  return (
    <div className="grid grid-cols-12 gap-3">
      <div className="col-span-2 hidden md:flex flex-col gap-2 items-center">
        {list.map((img, i) => (
          <button
            key={i}
            type="button"
            onMouseEnter={() => setActive(i)}
            onClick={() => setActive(i)}
            data-cursor="hover"
            className={cn(
              "block aspect-square w-full overflow-hidden border-2 transition-colors p-2",
              FRAME_BG,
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
      <div className="col-span-12 md:col-span-10">
        <motion.div
          key={active}
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "relative aspect-square overflow-hidden border border-ink-700 p-10 md:p-16",
            FRAME_BG,
          )}
        >
          <img
            src={main}
            alt=""
            className="w-full h-full object-contain"
            style={{
              filter:
                "drop-shadow(0 0 60px rgb(168 255 54 / 0.08)) drop-shadow(0 0 30px rgb(0 0 0 / 0.6))",
            }}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 mix-blend-screen"
            style={{
              background:
                "radial-gradient(ellipse at 70% 20%, rgba(168,255,54,0.10), transparent 60%)",
            }}
          />
        </motion.div>
      </div>
    </div>
  );
}

function BoldVariantSelector({
  variants,
  activeId,
  onChange,
}: {
  variants: ProductVariantDetailsModel[];
  activeId: string | null;
  onChange: (id: string) => void;
}) {
  if (variants.length <= 1) return null;
  return (
    <div className="space-y-2">
      <p className="text-mono text-[12px] text-acid">▶ VARIANT</p>
      <div className="flex flex-wrap gap-2">
        {variants.map((v) => {
          const active = v.id === activeId;
          return (
            <button
              key={v.id}
              type="button"
              data-cursor="hover"
              onClick={() => onChange(v.id)}
              className={cn(
                "h-11 px-4 text-mono text-[12px] border transition-colors",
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
          duration={1.6}
          className="text-bone-50 tabular-nums"
        />
      </div>
      <div className="relative h-1 bg-ink-700 mt-1.5 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${Math.min(100, (row.value / max) * 100)}%` }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="absolute left-0 top-0 h-full bg-acid"
        />
      </div>
    </div>
  );
}

function BoldAttributes({
  attributes,
}: {
  attributes?: ProductDetailsAttributesModel;
}) {
  if (!attributes) return null;
  const rows: { label: string; value: React.ReactNode }[] = [];
  if (attributes.brand)
    rows.push({ label: "BRAND", value: attributes.brand.name });
  if (attributes.strain) {
    rows.push({
      label: "STRAIN",
      value: (
        <span className="inline-flex items-center gap-3">
          {attributes.strain.name}
          {attributes.strain.prevalence?.name && (
            <span className="text-mono text-[12px] text-acid">
              [{attributes.strain.prevalence.name}]
            </span>
          )}
        </span>
      ),
    });
  }
  if (attributes.productType)
    rows.push({ label: "TYPE", value: attributes.productType.name });
  if (attributes.qualityLine)
    rows.push({ label: "LINE", value: attributes.qualityLine.name });
  if (attributes.effects?.length)
    rows.push({
      label: "EFFECTS",
      value: <Chips items={attributes.effects.map((e) => e.name)} />,
    });
  if (attributes.flavorings?.length)
    rows.push({
      label: "FLAVORS",
      value: <Chips items={attributes.flavorings.map((e) => e.name)} />,
    });
  if (attributes.scents?.length)
    rows.push({
      label: "SCENTS",
      value: <Chips items={attributes.scents.map((e) => e.name)} />,
    });
  if (attributes.tags?.length)
    rows.push({
      label: "TAGS",
      value: <Chips items={attributes.tags.map((e) => `#${e.name}`)} />,
    });

  if (!rows.length) return null;
  return (
    <dl className="divide-y divide-ink-700 border-y border-ink-700">
      {rows.map((r) => (
        <div
          key={r.label}
          className="grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-x-8 gap-y-2 py-4"
        >
          <dt className="text-mono text-[12px] text-acid">{r.label}</dt>
          <dd className="text-bone-50/85">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Chips({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((i) => (
        <span
          key={i}
          className="text-mono text-[12px] px-3 py-1 border border-ink-700 text-bone-50/80"
        >
          {i}
        </span>
      ))}
    </div>
  );
}

function PdpSkeleton() {
  return (
    <section className="container-max py-12 grid grid-cols-1 md:grid-cols-12 gap-x-12 gap-y-10">
      <div className="md:col-span-7">
        <Skeleton className="aspect-square" />
      </div>
      <div className="md:col-span-5 space-y-6">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    </section>
  );
}
