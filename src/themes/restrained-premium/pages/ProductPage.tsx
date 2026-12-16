import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useProduct } from "@core/api/queries";
import { useCartActions } from "@core/api/cart/useCartActions";
import { useServerCartView } from "@core/api/cart/useServerCartView";
import { useScope } from "@core/store/scope";
import { Skeleton } from "@restrained/components/ui/Skeleton";
import { Tag } from "@restrained/components/ui/Tag";
import { Price } from "@restrained/components/ui/Price";
import { Button } from "@restrained/components/ui/Button";
import { Gallery } from "@restrained/components/pdp/Gallery";
import { VariantSelector } from "@restrained/components/pdp/VariantSelector";
import { CannabinoidsBars } from "@restrained/components/pdp/CannabinoidsBars";
import { AttributesPanel } from "@restrained/components/pdp/AttributesPanel";
import { DocumentsLinks } from "@restrained/components/pdp/DocumentsLinks";
import { LinkedPromotions } from "@restrained/components/pdp/LinkedPromotions";
import { Relations } from "@restrained/components/pdp/Relations";
import { RevealOnScroll } from "@core/motion/RevealOnScroll";
import { formatStock } from "@core/lib/format";
import { DEFAULT_CURRENCY, variantPricing } from "@core/api/models";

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
  const hasTerpenes =
    (activeVariant?.compounds?.terpenes?.length ?? 0) > 0;
  const hasCompounds =
    (activeVariant?.compounds?.thc?.length ?? 0) +
      (activeVariant?.compounds?.cbd?.length ?? 0) >
    0;
  const hasDocs = (activeVariant?.documents?.length ?? 0) > 0;
  const hasAttrs = product.attributes
    ? Object.values(product.attributes).some((v) =>
        Array.isArray(v) ? v.length > 0 : Boolean(v),
      )
    : false;

  return (
    <article>
      <nav className="container-max pt-12 text-base text-stone-500 flex items-center gap-2 flex-wrap">
        <Link to="/demo/light/products" className="hover:text-ink-950">
          All products
        </Link>
        {product.attributes?.category?.id && (
          <>
            <span>/</span>
            <Link
              to={`/demo/light/categories/${product.attributes.category.id}`}
              className="hover:text-ink-950"
            >
              {product.attributes.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-ink-950">{product.name}</span>
      </nav>

      {/* Hero / buy column */}
      <section className="container-max py-12 grid grid-cols-1 md:grid-cols-12 gap-x-12 gap-y-10">
        <div className="md:col-span-7 lg:col-span-7 md:sticky md:top-32 self-start">
          <Gallery
            key={activeVariant?.id ?? "default"}
            images={
              activeVariant?.images?.length
                ? activeVariant.images
                : product.images
            }
            fallbackName={
              product.attributes?.category?.name ?? product.name
            }
          />
        </div>

        <div className="md:col-span-5 lg:col-span-5 space-y-8">
          {product.attributes?.brand?.name && (
            <p className="text-base text-stone-500">
              {product.attributes.brand.name}
            </p>
          )}
          <h1 className="font-display text-4xl md:text-5xl leading-[1.05]">
            {product.name}
          </h1>

          {activeVariant && activePricing && (
            // Center the tag beside the larger price text.
            <div className="flex items-center gap-4">
              <Price
                base={activePricing.base}
                sale={activePricing.sale ?? undefined}
                currency={DEFAULT_CURRENCY}
                size="xl"
              />
              {activeVariant.promotionIds &&
                activeVariant.promotionIds.length > 0 && (
                  <Tag tone="emerald">On offer</Tag>
                )}
            </div>
          )}

          <VariantSelector
            variants={variants}
            activeId={activeVariant?.id ?? null}
            onChange={setActiveVariantId}
          />

          {activeVariant && (
            <p className="text-base text-stone-600">
              {stockQty > 0 ? (
                <>
                  In stock ·{" "}
                  {formatStock(stockQty, activeVariant.stock?.uom ?? undefined)}
                </>
              ) : (
                <span className="text-accent-rose">Currently sold out</span>
              )}
            </p>
          )}

          {cartQty > 0 ? (
            <div className="w-full h-16 flex items-stretch rounded-full bg-emerald-deep text-bone-50 shadow-[0_8px_24px_rgb(15_59_46/0.18)]">
              <button
                type="button"
                onClick={decrement}
                disabled={isCreatingCart}
                aria-label="Decrease quantity"
                data-cursor="hover"
                className="w-16 shrink-0 grid place-items-center rounded-l-full hover:bg-ink-950 transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <Minus className="h-5 w-5" strokeWidth={1.6} />
              </button>
              <span className="flex-1 grid place-items-center text-lg font-medium tabular-nums">
                {cartQty}
              </span>
              <button
                type="button"
                onClick={increment}
                disabled={isCreatingCart || cartQty >= stockQty}
                aria-label="Increase quantity"
                data-cursor="hover"
                className="w-16 shrink-0 grid place-items-center hover:bg-ink-950 transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <Plus className="h-5 w-5" strokeWidth={1.6} />
              </button>
              <button
                type="button"
                onClick={removeFromBag}
                disabled={isCreatingCart}
                aria-label="Remove from bag"
                data-cursor="hover"
                className="w-16 shrink-0 grid place-items-center rounded-r-full border-l border-bone-50/20 hover:bg-ink-950 transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <Trash2 className="h-5 w-5" strokeWidth={1.6} />
              </button>
            </div>
          ) : (
            <Button
              onClick={addToCart}
              disabled={!activePricing || stockQty <= 0 || isCreatingCart}
              variant="primary"
              size="lg"
              className="w-full"
            >
              Add to bag
            </Button>
          )}

          {activeVariant?.package?.itemSize && (
            <p className="text-base text-stone-500">
              {activeVariant.package.itemSize.value}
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

      {/* Description */}
      {product.description && (
        <PdpSection title="What it is">
          <p className="text-stone-700 leading-relaxed text-lg max-w-3xl">
            {product.description}
          </p>
        </PdpSection>
      )}

      {/* Lab profile */}
      {(hasCompounds || hasTerpenes) && (
        <PdpSection title="Lab profile">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
            {hasCompounds && (
              <div className="md:col-span-7">
                <p className="font-display text-2xl mb-6">Cannabinoids</p>
                <CannabinoidsBars compounds={activeVariant?.compounds} />
              </div>
            )}
            {hasTerpenes && (
              <div className="md:col-span-5">
                <p className="font-display text-2xl mb-6">Terpenes</p>
                <ul className="flex flex-wrap gap-2">
                  {activeVariant!.compounds!.terpenes!.map((rawT, i) => {
                    const t = rawT as {
                      label?: string;
                      type?: string;
                      name?: string;
                      values?: number[];
                      value?: number;
                      uom?: string;
                      unit?: string;
                    };
                    const label =
                      t.label ?? t.type ?? t.name ?? "Terpene";
                    const value =
                      typeof t.value === "number"
                        ? t.value
                        : t.values?.[0] ?? 0;
                    const unit = t.uom ?? t.unit ?? "%";
                    return (
                      <Tag key={`${label}-${i}`}>
                        {label} · {value}
                        {unit ? ` ${unit}` : ""}
                      </Tag>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </PdpSection>
      )}

      {/* Attributes */}
      {hasAttrs && (
        <PdpSection title="Profile & origin">
          <AttributesPanel attributes={product.attributes} />
        </PdpSection>
      )}

      {/* Documents */}
      {hasDocs && (
        <PdpSection title="Documents · COA">
          <DocumentsLinks documents={activeVariant!.documents} />
        </PdpSection>
      )}

      {/* Related */}
      <Relations relations={data?.relations} />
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
    <section className="border-t border-ink-950/10">
      <div className="container-max py-20 md:py-28 grid grid-cols-1 md:grid-cols-12 gap-x-12 gap-y-10">
        <RevealOnScroll className="md:col-span-3">
          <h2 className="font-display text-3xl md:text-4xl leading-[1.05]">
            {title}
          </h2>
        </RevealOnScroll>
        <RevealOnScroll className="md:col-span-9" delay={0.05}>
          {children}
        </RevealOnScroll>
      </div>
    </section>
  );
}

function PdpSkeleton() {
  return (
    <section className="container-max py-12 grid grid-cols-1 md:grid-cols-12 gap-x-12 gap-y-10">
      <div className="md:col-span-7"><Skeleton className="aspect-square" /></div>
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
