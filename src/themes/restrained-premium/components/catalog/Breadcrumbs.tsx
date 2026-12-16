import { Link } from "react-router";
import { Fragment } from "react";

export type Crumb = { label: string; to?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  if (!items.length) return null;
  return (
    <nav
      aria-label="Breadcrumb"
      className="text-sm uppercase tracking-[0.3em] text-stone-500 flex items-center gap-2 flex-wrap"
    >
      {items.map((c, i) => {
        const last = i === items.length - 1;
        return (
          <Fragment key={`${c.label}-${i}`}>
            {last || !c.to ? (
              <span className="text-ink-950">{c.label}</span>
            ) : (
              <Link to={c.to} className="hover:text-ink-950">
                {c.label}
              </Link>
            )}
            {!last && <span aria-hidden>/</span>}
          </Fragment>
        );
      })}
    </nav>
  );
}
