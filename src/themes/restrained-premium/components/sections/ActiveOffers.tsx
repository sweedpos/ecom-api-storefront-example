import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import { usePromotions } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { Skeleton } from "@restrained/components/ui/Skeleton";
import { RevealOnScroll } from "@core/motion/RevealOnScroll";
import { promoImage } from "@core/lib/promoImages";
import type { PromotionModel } from "@core/api/models";

/**
 * Hero promotion strip. Lead full-bleed banner + a 3-up row of two
 * promo cards and one bright CTA tile linking to all promotions.
 */
export function ActiveOffers() {
  const saleType = useScope((s) => s.saleType);
  const { data, isPending } = usePromotions(saleType, 1, 6);
  const items = data?.items ?? [];
  const totalOffers = data?.totalItems ?? items.length;

  if (!isPending && items.length === 0) return null;

  const lead = items[0];
  const supporting = items.slice(1, 3);

  return (
    <section className="container-max py-24">
      <div className="flex items-baseline justify-between gap-6 mb-10">
        <h2 className="font-display text-4xl md:text-6xl leading-[0.98]">
          Active <span className="italic text-emerald-deep">offers</span>
        </h2>
        <Link
          to="/demo/light/promotions"
          className="text-sm uppercase tracking-[0.3em] hover:text-emerald-deep shrink-0"
        >
          View all →
        </Link>
      </div>

      {isPending ? (
        <Skeleton className="aspect-[21/9]" />
      ) : lead ? (
        <RevealOnScroll variant="fade-up">
          <Link
            to={`/demo/light/promotions/${lead.id}`}
            className="group block relative overflow-hidden aspect-[21/9] bg-bone-100"
            data-cursor="hover"
          >
            <PromoBanner
              promotion={lead}
              image={promoImage(0, { w: 2400, h: 1000 })}
              large
            />
          </Link>
        </RevealOnScroll>
      ) : null}

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        {isPending &&
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[4/3]" />
          ))}

        {!isPending &&
          supporting.map((p, i) => (
            <RevealOnScroll key={p.id} delay={i * 0.05} variant="fade-up">
              <Link
                to={`/demo/light/promotions/${p.id}`}
                className="group block relative overflow-hidden aspect-[4/3] bg-bone-100"
                data-cursor="hover"
              >
                <PromoBanner
                  promotion={p}
                  image={promoImage(i + 1, { w: 1200, h: 900 })}
                />
              </Link>
            </RevealOnScroll>
          ))}

        {!isPending && (
          <RevealOnScroll delay={0.1} variant="fade-up">
            <ShowAllOffersCTA count={totalOffers} />
          </RevealOnScroll>
        )}
      </div>
    </section>
  );
}

function PromoBanner({
  promotion,
  image,
  large = false,
}: {
  promotion: PromotionModel;
  image: string;
  large?: boolean;
}) {
  return (
    <>
      <img
        src={image}
        alt={promotion.name}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-ink-950/20 to-transparent" />
      <div className="absolute inset-0 p-6 md:p-10 flex flex-col justify-between text-bone-50">
        <p className="text-sm uppercase tracking-[0.3em] opacity-80">
          {promotion.schedule ? `${promotion.schedule} · Offer` : "Offer"}
        </p>
        <div className="flex items-end justify-between gap-6">
          <div>
            <p
              className={
                large
                  ? "font-display text-4xl md:text-6xl leading-[1.05] max-w-[18ch]"
                  : "font-display text-2xl md:text-3xl leading-tight"
              }
            >
              {promotion.name}
            </p>
            {promotion.description && large && (
              <p className="mt-3 max-w-md opacity-85">{promotion.description}</p>
            )}
          </div>
          <span
            className={
              "grid place-items-center rounded-full bg-bone-50 text-ink-950 transition-transform duration-500 group-hover:scale-110 " +
              (large ? "h-14 w-14" : "h-12 w-12")
            }
          >
            <ArrowUpRight className="h-5 w-5" strokeWidth={1.4} />
          </span>
        </div>
      </div>
    </>
  );
}

function ShowAllOffersCTA({ count }: { count: number }) {
  return (
    <Link
      to="/demo/light/promotions"
      className="group block relative overflow-hidden aspect-[4/3] bg-emerald-deep text-bone-50"
      data-cursor="hover"
    >
      <Halo />
      <div className="absolute inset-0 p-6 md:p-10 flex flex-col justify-between">
        <p className="text-sm uppercase tracking-[0.3em] opacity-80">
          {count} live offer{count === 1 ? "" : "s"}
        </p>
        <div className="flex items-end justify-between gap-6">
          <p className="font-display text-3xl md:text-5xl leading-[1.05] italic max-w-[14ch]">
            Show all offers.
          </p>
          <span className="h-12 w-12 grid place-items-center rounded-full bg-bone-50 text-emerald-deep transition-transform duration-500 group-hover:rotate-45">
            <ArrowUpRight className="h-5 w-5" strokeWidth={1.4} />
          </span>
        </div>
      </div>
    </Link>
  );
}

function Halo() {
  return (
    <svg
      className="absolute -right-1/3 -top-1/3 w-[140%] h-[140%] opacity-25 mix-blend-screen pointer-events-none"
      viewBox="0 0 200 200"
      aria-hidden
    >
      <defs>
        <radialGradient id="active-offers-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--color-lime-wash)" stopOpacity="1" />
          <stop offset="60%" stopColor="var(--color-emerald-mid)" stopOpacity="0.4" />
          <stop offset="100%" stopColor="var(--color-emerald-deep)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="100" fill="url(#active-offers-halo)" />
    </svg>
  );
}
