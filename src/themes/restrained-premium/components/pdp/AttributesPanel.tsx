import type { ProductDetailsAttributesModel } from "@core/api/models";
import { Tag } from "@restrained/components/ui/Tag";

export function AttributesPanel({
  attributes,
}: {
  attributes?: ProductDetailsAttributesModel;
}) {
  if (!attributes) return null;
  const rows: { label: string; value: React.ReactNode }[] = [];

  if (attributes.brand) {
    rows.push({ label: "Brand", value: attributes.brand.name });
  }
  if (attributes.strain) {
    rows.push({
      label: "Strain",
      value: (
        <span className="inline-flex items-center gap-2">
          {attributes.strain.name}
          {attributes.strain.prevalence?.name && (
            <Tag tone="emerald">{attributes.strain.prevalence.name}</Tag>
          )}
        </span>
      ),
    });
  }
  if (attributes.productType) {
    rows.push({ label: "Type", value: attributes.productType.name });
  }
  if (attributes.qualityLine) {
    rows.push({ label: "Line", value: attributes.qualityLine.name });
  }
  if (attributes.effects?.length) {
    rows.push({
      label: "Effects",
      value: (
        <div className="flex flex-wrap gap-1.5">
          {attributes.effects.map((e) => (
            <Tag key={e.id}>{e.name}</Tag>
          ))}
        </div>
      ),
    });
  }
  if (attributes.flavorings?.length) {
    rows.push({
      label: "Flavorings",
      value: (
        <div className="flex flex-wrap gap-1.5">
          {attributes.flavorings.map((e) => (
            <Tag key={e.id}>{e.name}</Tag>
          ))}
        </div>
      ),
    });
  }
  if (attributes.scents?.length) {
    rows.push({
      label: "Scents",
      value: (
        <div className="flex flex-wrap gap-1.5">
          {attributes.scents.map((e) => (
            <Tag key={e.id}>{e.name}</Tag>
          ))}
        </div>
      ),
    });
  }
  if (attributes.tags?.length) {
    rows.push({
      label: "Tags",
      value: (
        <div className="flex flex-wrap gap-1.5">
          {attributes.tags.map((e) => (
            <Tag key={e.id} tone="ghost">
              #{e.name}
            </Tag>
          ))}
        </div>
      ),
    });
  }

  if (!rows.length) return null;
  return (
    <dl className="grid grid-cols-1 sm:grid-cols-[minmax(120px,180px)_1fr] gap-x-8 gap-y-5">
      {rows.map((r) => (
        <div
          key={r.label}
          className="contents sm:contents border-b sm:border-b-0 border-ink-950/10 pb-4 sm:pb-0"
        >
          <dt className="text-sm uppercase tracking-[0.25em] text-stone-500 sm:pt-1">
            {r.label}
          </dt>
          <dd className="text-stone-800">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}
