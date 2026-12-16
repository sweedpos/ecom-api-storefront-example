import type { ProductCompoundsModel } from "@core/api/models";

type Row = { label: string; value: number; unit: string };

function pickValue(values: number[] | undefined, fallback?: number): number {
  if (!values || values.length === 0) return fallback ?? 0;
  if (values.length === 1) return values[0];
  // Range — use the upper bound, it reads as the "max" potency.
  return Math.max(...values);
}

function flatten(c?: ProductCompoundsModel): Row[] {
  if (!c) return [];
  const rows: Row[] = [];
  const push = (group: "thc" | "cbd", items?: unknown[]) => {
    for (const raw of items ?? []) {
      const it = raw as {
        label?: string;
        type?: string;
        name?: string;
        values?: number[];
        value?: number;
        uom?: string;
        unit?: string;
      };
      const label = it.label ?? it.type ?? it.name ?? group.toUpperCase();
      const value =
        typeof it.value === "number" ? it.value : pickValue(it.values);
      if (!value) continue;
      rows.push({
        label,
        value,
        unit: it.uom ?? it.unit ?? "%",
      });
    }
  };
  push("thc", c.thc as unknown[] | undefined);
  push("cbd", c.cbd as unknown[] | undefined);
  return rows;
}

export function CannabinoidsBars({
  compounds,
}: {
  compounds?: ProductCompoundsModel;
}) {
  const items = flatten(compounds);
  if (!items.length) return null;
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <div className="space-y-3">
      {items.map((c, i) => (
        <div key={`${c.label}-${i}`}>
          <div className="flex items-baseline justify-between text-base">
            <span className="uppercase tracking-[0.2em] text-stone-500">
              {c.label}
            </span>
            <span>
              {c.value}
              {c.unit ? ` ${c.unit}` : ""}
            </span>
          </div>
          <div className="h-1 bg-bone-100 mt-1.5">
            <div
              className="h-full bg-emerald-deep transition-[width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ width: `${Math.min(100, (c.value / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
