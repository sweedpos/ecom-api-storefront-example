import type { ProductDetailsRelationsModel } from "@core/api/models";
import { ProductCard } from "@restrained/components/catalog/ProductCard";

export function Relations({
  relations,
}: {
  relations?: ProductDetailsRelationsModel;
}) {
  const related = relations?.related ?? [];
  if (related.length === 0) return null;
  return (
    <section className="container-max py-24 border-t border-ink-950/10">
      <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
        You may also like
      </p>
      <h2 className="font-display text-3xl md:text-4xl mt-3 mb-10">
        Related cultivars.
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-12">
        {related.slice(0, 4).map((p) => (
          <ProductCard key={p.id} product={p} size="sm" />
        ))}
      </div>
    </section>
  );
}
