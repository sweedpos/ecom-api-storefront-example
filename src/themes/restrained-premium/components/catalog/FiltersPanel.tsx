import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { CatalogFilterModel } from "@core/api/models";
import { cn } from "@core/lib/cn";

export type FilterValue = string[] | undefined;

export type FilterValues = Record<string, FilterValue>;

export function FiltersPanel({
  filters,
  values,
  onChange,
  onReset,
  pending = false,
}: {
  filters: CatalogFilterModel[];
  values: FilterValues;
  onChange: (next: FilterValues) => void;
  onReset: () => void;
  /**
   * When the catalog is refetching after a filter change, we keep the
   * panel mounted (placeholderData keeps filterModels around) but dim
   * it and block input so the user can't queue more flips mid-flight.
   */
  pending?: boolean;
}) {
  const totalSelected = Object.values(values).reduce(
    (n, v) => n + (v?.length ?? 0),
    0,
  );
  return (
    <aside
      aria-busy={pending}
      className={cn(
        "space-y-2 transition-opacity duration-200",
        pending && "opacity-60 pointer-events-none",
      )}
    >
      <div className="flex items-baseline justify-between mb-4">
        <p className="text-sm uppercase tracking-[0.25em] text-stone-500">
          Refine
        </p>
        <button
          type="button"
          onClick={onReset}
          disabled={totalSelected === 0}
          className="text-sm uppercase tracking-[0.25em] text-stone-500 hover:text-ink-950 disabled:opacity-40 disabled:hover:text-stone-500"
          data-cursor="hover"
        >
          {totalSelected > 0 ? `Reset · ${totalSelected}` : "Reset"}
        </button>
      </div>
      {filters
        .filter((f) => f.options && f.options.length > 0 && f.name?.trim())
        .map((f) => (
          <FilterGroup
            key={f.key}
            filter={f}
            value={values[f.key]}
            onValueChange={(next) => onChange({ ...values, [f.key]: next })}
          />
        ))}
    </aside>
  );
}

function FilterGroup({
  filter,
  value,
  onValueChange,
}: {
  filter: CatalogFilterModel;
  value: FilterValue;
  onValueChange: (next: FilterValue) => void;
}) {
  const selected = value ?? [];
  // Collapse all groups by default — matches the bold theme's behaviour
  // and stops the rail from running off the bottom of the viewport
  // before the user has expressed any intent. Groups with an active
  // selection start open so the user keeps context.
  const [open, setOpen] = useState(selected.length > 0);

  function toggle(optionValue: string) {
    const id = String(optionValue);
    if (filter.type === "single") {
      onValueChange(selected.includes(id) ? undefined : [id]);
      return;
    }
    const next = selected.includes(id)
      ? selected.filter((x) => x !== id)
      : [...selected, id];
    onValueChange(next.length === 0 ? undefined : next);
  }

  const label = filter.name?.trim() || filter.key;

  return (
    <div className="border-t border-ink-950/10">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between py-4 text-left"
        data-cursor="hover"
        aria-expanded={open}
      >
        <span className="text-sm font-medium capitalize inline-flex items-baseline gap-2">
          {label}
          {selected.length > 0 && (
            <span className="text-sm text-emerald-deep tabular-nums">
              · {selected.length}
            </span>
          )}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 transition-transform shrink-0",
            open ? "rotate-180" : "",
          )}
          strokeWidth={1.4}
        />
      </button>
      {open && filter.options && (
        <ul className="space-y-1.5 max-h-72 overflow-y-auto pb-4 pr-1 [scrollbar-width:thin]">
          {filter.options.map((opt) => {
            const id = String(opt.value);
            const isOn = selected.includes(id);
            return (
              <li key={id}>
                <label className="flex items-center gap-3 cursor-pointer text-sm hover:text-emerald-deep py-1">
                  <span
                    className={cn(
                      "h-4 w-4 border border-ink-950/30 grid place-items-center transition-colors shrink-0",
                      isOn ? "bg-ink-950 border-ink-950" : "bg-bone-50",
                    )}
                  >
                    {isOn && (
                      <span className="h-1.5 w-1.5 bg-bone-50 rounded-full" />
                    )}
                  </span>
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={isOn}
                    onChange={() => toggle(opt.value)}
                  />
                  <span className="flex-1">{opt.name}</span>
                  {opt.count !== undefined && (
                    <span className="text-base text-stone-500">{opt.count}</span>
                  )}
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
