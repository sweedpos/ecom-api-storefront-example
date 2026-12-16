import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { usePromotions } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { Skeleton } from "@restrained/components/ui/Skeleton";
import { Tag } from "@restrained/components/ui/Tag";
import { RevealOnScroll } from "@core/motion/RevealOnScroll";
import { promoImage } from "@core/lib/promoImages";
import type { PromotionModel } from "@core/api/models";

/**
 * Two featured promotions — editorial-scale cards with photography from
 * the curated Unsplash pool, no prices, no products. When the live API
 * has only one active promotion, the single card stretches to span both
 * columns so the row never reads as half-empty.
 */
export function FeaturedDuo() {
  const saleType = useScope((s) => s.saleType);
  const { data, isPending } = usePromotions(saleType, 1, 2);
  const promos = data?.items ?? [];

  if (!isPending && promos.length === 0) return null;

  return (
    <section className="container-max py-24">
      <div className="flex items-end justify-between mb-10 gap-6">
        <div>
          <h2 className="font-display text-4xl md:text-6xl leading-[0.98]">
            Two we'd recommend
            <br />
            <span className="italic text-emerald-deep">this week</span>
          </h2>
          <p className="mt-4 text-stone-600 max-w-md text-base">
            Hand-picked offers from the current rotation — no prices, just
            stories. Tap a card for the full promo.
          </p>
        </div>
        <Link
          to="/demo/light/promotions"
          className="hidden md:inline text-sm uppercase tracking-[0.2em] text-stone-500 hover:text-emerald-deep underline underline-offset-4 decoration-stone-300 hover:decoration-emerald-deep shrink-0"
          data-cursor="hover"
        >
          See all offers →
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
        {isPending &&
          Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="space-y-4">
              <Skeleton className="aspect-[5/6]" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-8 w-2/3" />
            </div>
          ))}

        {!isPending &&
          promos.map((p, i) => (
            <RevealOnScroll
              key={p.id}
              delay={i * 0.08}
              variant="fade-up"
              className={
                // Single promo on the API → stretch the lone card across
                // both columns so it doesn't sit alone next to a void.
                promos.length === 1 ? "md:col-span-2" : ""
              }
            >
              <PromoCard
                promo={p}
                index={i}
                wide={promos.length === 1}
              />
            </RevealOnScroll>
          ))}
      </div>
    </section>
  );
}

function PromoCard({
  promo,
  index,
  wide,
}: {
  promo: PromotionModel;
  index: number;
  wide: boolean;
}) {
  const img = promoImage(index, { w: wide ? 2400 : 1400, h: wide ? 1100 : 1700 });

  return (
    <Link
      to={`/demo/light/promotions/${promo.id}`}
      className="group block"
      data-cursor="hover"
    >
      <div
        className={
          "relative overflow-hidden bg-bone-100 " +
          (wide ? "aspect-[21/9]" : "aspect-[5/6]")
        }
      >
        <img
          src={img}
          alt={promo.name}
          loading={index === 0 ? "eager" : "lazy"}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/60 via-ink-950/15 to-transparent" />

        <div className="absolute left-5 top-5 flex flex-col items-start gap-2">
          <Tag tone="emerald">Offer</Tag>
          {promo.schedule && <Tag tone="ink">{promo.schedule}</Tag>}
        </div>

        <div className="absolute right-5 bottom-5 h-12 w-12 grid place-items-center bg-bone-50 text-ink-950 rounded-full transition-transform duration-500 group-hover:bg-emerald-deep group-hover:text-bone-50 group-hover:scale-110">
          <ArrowUpRight className="h-5 w-5" strokeWidth={1.4} />
        </div>
      </div>

      <div className="mt-6">
        <p className="text-sm uppercase tracking-[0.25em] text-stone-500">
          From the offers · {String(index + 1).padStart(2, "0")}
        </p>
        <p className="font-display text-3xl md:text-4xl mt-2 leading-[1.05]">
          {promo.name}
        </p>
        {promo.description && (
          <p className="mt-3 text-stone-600 line-clamp-2 max-w-[44ch]">
            {promo.description}
          </p>
        )}
      </div>
    </Link>
  );
}
