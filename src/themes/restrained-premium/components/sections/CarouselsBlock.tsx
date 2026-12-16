import { useCarousels } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { Skeleton } from "@restrained/components/ui/Skeleton";
import { CuratedCarousel } from "./CuratedCarousel";

export function CarouselsBlock() {
  const saleType = useScope((s) => s.saleType);
  const { data, isPending } = useCarousels(saleType, 1, 3);
  const carousels = data?.items ?? [];

  if (isPending) {
    return (
      <section className="py-20 space-y-20">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="space-y-6 container-max">
            <Skeleton className="h-10 w-72" />
            <div className="flex gap-6">
              {Array.from({ length: 4 }).map((_, j) => (
                <Skeleton key={j} className="aspect-square w-1/4" />
              ))}
            </div>
          </div>
        ))}
      </section>
    );
  }

  if (carousels.length === 0) return null;

  return (
    <section className="py-20 space-y-24">
      {carousels.slice(0, 2).map((c) => (
        <CuratedCarousel
          key={c.id}
          carouselId={c.id}
          title={c.name}
          subtitle={c.description ?? undefined}
          filters={c.filters}
        />
      ))}
    </section>
  );
}
