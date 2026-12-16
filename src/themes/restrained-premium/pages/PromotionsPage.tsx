import { Link } from "react-router";
import { usePromotions } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { Skeleton } from "@restrained/components/ui/Skeleton";
import { RevealOnScroll } from "@core/motion/RevealOnScroll";
import { promoImage } from "@core/lib/promoImages";

export default function PromotionsPage() {
  const saleType = useScope((s) => s.saleType);
  const { data, isPending } = usePromotions(saleType, 1, 20);
  const items = data?.items ?? [];

  return (
    <section className="container-max py-20">
      <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
        Active offers
      </p>
      <h1 className="font-display text-5xl md:text-6xl mt-3">
        On rotation now.
      </h1>

      <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12">
        {isPending &&
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-4">
              <Skeleton className="aspect-[16/10]" />
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}

        {items.map((p, i) => (
          <RevealOnScroll key={p.id} delay={i * 0.05}>
            <Link
              to={`/demo/light/promotions/${p.id}`}
              className="group block"
              data-cursor="hover"
            >
              <div className="aspect-[16/10] bg-bone-100 overflow-hidden">
                <img
                  src={promoImage(i, { w: 1600, h: 1000 })}
                  alt={p.name}
                  className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  loading="lazy"
                />
              </div>
              <p className="font-display text-3xl mt-6 group-hover:text-emerald-deep transition-colors">
                {p.name}
              </p>
              {p.description && (
                <p className="mt-2 text-stone-600 line-clamp-2">{p.description}</p>
              )}
              {p.schedule && (
                <p className="mt-2 text-sm uppercase tracking-[0.3em] text-stone-500">
                  Schedule · {p.schedule}
                </p>
              )}
            </Link>
          </RevealOnScroll>
        ))}
      </div>

      {!isPending && items.length === 0 && (
        <p className="mt-16 text-stone-500">No active offers right now.</p>
      )}
    </section>
  );
}
