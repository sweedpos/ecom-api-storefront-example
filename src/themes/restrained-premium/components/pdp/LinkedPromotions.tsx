import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import type {
  PromotionModel,
  ProductDetailsRelationsModel,
} from "@core/api/models";

/**
 * Renders only the promotions the active variant is enrolled in.
 * Pulls the promo names + schedules from `relations.promotions` instead
 * of leaving the user with an opaque "On offer" tag.
 */
export function LinkedPromotions({
  variantPromotionIds,
  relations,
}: {
  variantPromotionIds?: string[];
  relations?: ProductDetailsRelationsModel;
}) {
  const allPromos = relations?.promotions ?? [];
  if (!variantPromotionIds?.length || !allPromos.length) return null;

  const linked = allPromos.filter((p) =>
    variantPromotionIds.includes(p.id),
  );
  if (!linked.length) return null;

  return (
    <div className="border border-emerald-deep/20 bg-emerald-deep/[0.04] divide-y divide-emerald-deep/15">
      {linked.map((p) => (
        <PromoLine key={p.id} promotion={p} />
      ))}
    </div>
  );
}

function PromoLine({ promotion }: { promotion: PromotionModel }) {
  return (
    <Link
      to={`/demo/light/promotions/${promotion.id}`}
      className="group flex items-center justify-between gap-4 px-5 py-4 hover:bg-emerald-deep hover:text-bone-50 transition-colors"
      data-cursor="hover"
    >
      <div className="min-w-0">
        <p className="font-display text-xl leading-tight truncate">
          {promotion.name}
        </p>
        {(promotion.schedule || promotion.description) && (
          <p className="mt-1 text-base text-stone-600 group-hover:text-bone-50/80 line-clamp-1">
            {[promotion.schedule, promotion.description]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}
      </div>
      <span className="h-10 w-10 grid place-items-center rounded-full bg-emerald-deep text-bone-50 group-hover:bg-bone-50 group-hover:text-emerald-deep shrink-0 transition-colors">
        <ArrowUpRight className="h-4 w-4" strokeWidth={1.4} />
      </span>
    </Link>
  );
}
