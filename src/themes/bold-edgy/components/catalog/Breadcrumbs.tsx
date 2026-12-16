import { Link } from "react-router";
import { Fragment } from "react";

export type Crumb = { label: string; to?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  if (!items.length) return null;
  return (
    <nav
      aria-label="Breadcrumb"
      className="text-mono text-[12px] uppercase tracking-[0.3em] text-stone-400 flex items-center gap-2 flex-wrap"
    >
      {items.map((c, i) => {
        const last = i === items.length - 1;
        return (
          <Fragment key={`${c.label}-${i}`}>
            {last || !c.to ? (
              <span className="text-bone-50">{c.label}</span>
            ) : (
              <Link
                to={c.to}
                className="text-stone-400 hover:text-acid transition-colors"
                data-cursor="hover"
              >
                {c.label}
              </Link>
            )}
            {!last && <span aria-hidden className="text-acid/60">/</span>}
          </Fragment>
        );
      })}
    </nav>
  );
}
