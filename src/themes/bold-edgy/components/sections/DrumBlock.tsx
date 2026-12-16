import { Link } from "react-router";
import { CategoryDrum } from "@bold/components/sections/CategoryDrum";

/**
 * Section shell around the 3D `CategoryDrum`. Renders the eyebrow,
 * the "Spin to choose" headline, and the "skip to menu" link.
 */
export function DrumBlock() {
  return (
    <section className="bg-ink-950 text-bone-50 py-20 md:py-28 border-b border-ink-700 relative overflow-hidden">
      <div className="container-max flex items-end justify-between gap-6 mb-10">
        <div>
          <p className="text-mono text-sm text-acid mb-3">▶ THE WHEEL</p>
          <h2 className="font-display font-black uppercase italic tracking-[-0.02em] text-5xl md:text-7xl leading-[0.9]">
            Spin to<br />
            <span className="text-scarlet">choose</span>
          </h2>
        </div>
        <Link
          to="/demo/bold/products"
          className="hidden md:inline-flex items-center gap-3 text-mono text-sm text-bone-50 hover:text-acid transition-colors group"
          data-cursor="hover"
        >
          <span className="kinetic-spaced">SKIP TO MENU</span>
          <span aria-hidden className="h-px w-12 bg-acid transition-all duration-500 group-hover:w-20" />
        </Link>
      </div>
      <CategoryDrum />
    </section>
  );
}
