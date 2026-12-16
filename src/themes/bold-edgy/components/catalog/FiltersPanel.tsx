import { useState } from "react";
import { Minus, Plus } from "lucide-react";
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
   * Catalog refetch in flight after a filter flip — keep the panel
   * mounted but dim it and block input so users can't queue more
   * toggles before the previous response lands.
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
        "transition-opacity duration-200",
        pending && "opacity-60 pointer-events-none",
      )}
    >
      <div className="flex items-baseline justify-between mb-5">
        <p className="text-mono text-[12px] text-acid">▶ REFINE</p>
        <button
          type="button"
          onClick={onReset}
          className="text-mono text-[12px] text-bone-50/65 hover:text-acid transition-colors disabled:opacity-30"
          disabled={totalSelected === 0}
          data-cursor="hover"
        >
          {totalSelected > 0 ? `RESET (${totalSelected})` : "RESET"}
        </button>
      </div>
      <div className="border-t border-ink-700">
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
      </div>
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
  // Groups with an active selection stay expanded so the user keeps
  // context as the list refetches; others remain collapsed by default.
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
    <div className="border-b border-ink-700">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between py-4 text-left text-mono text-[13px] uppercase tracking-[0.05em] text-bone-50/85 hover:text-acid transition-colors"
        data-cursor="hover"
      >
        <span className="flex items-center gap-2">
          {label}
          {selected.length > 0 && (
            <span className="text-mono text-[12px] text-acid">
              [{selected.length}]
            </span>
          )}
        </span>
        {open ? (
          <Minus className="h-3.5 w-3.5" strokeWidth={1.6} />
        ) : (
          <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
        )}
      </button>
      {open && filter.options && (
        <ul className="space-y-0 max-h-72 overflow-y-auto pb-3 pr-1 [scrollbar-width:thin]">
          {filter.options.map((opt) => {
            const id = String(opt.value);
            const isOn = selected.includes(id);
            return (
              <li key={id}>
                <label
                  className="flex items-center gap-3 cursor-pointer text-mono text-[12px] py-2 px-1 group/opt hover:bg-bone-50/[0.04] transition-colors"
                  data-cursor="hover"
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={isOn}
                    onChange={() => toggle(opt.value)}
                  />
                  <span
                    className={cn(
                      "h-4 w-4 border grid place-items-center transition-all duration-200 shrink-0",
                      isOn
                        ? "bg-acid border-acid"
                        : "bg-transparent border-ink-700 group-hover/opt:border-acid",
                    )}
                  >
                    {isOn && <Check />}
                  </span>
                  <span
                    className={cn(
                      "flex-1 transition-colors",
                      isOn ? "text-acid" : "text-bone-50/80 group-hover/opt:text-bone-50",
                    )}
                  >
                    {opt.name}
                  </span>
                  {opt.count !== undefined && (
                    <span className="text-mono text-[12px] text-stone-500">
                      {opt.count}
                    </span>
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

// Inline check glyph — square, two crisp diagonals.
function Check() {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      stroke="var(--color-ink-950)"
      strokeWidth="2"
      strokeLinecap="square"
    >
      <path d="M2 5L4.5 7.5L8 3.5" />
    </svg>
  );
}

