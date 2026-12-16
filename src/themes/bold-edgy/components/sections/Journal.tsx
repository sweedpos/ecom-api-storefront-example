import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import posts from "@content/blog/posts.json";

type Post = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  author: string;
  category: string;
};

/** Three-up journal preview teasing the latest field notes. */
export function Journal() {
  const list = (posts as Post[]).slice(0, 3);
  return (
    <section className="bg-ink-950 text-bone-50 py-24 md:py-32 border-b border-ink-700">
      <div className="container-max">
        <div className="flex items-end justify-between mb-12">
          <div>
            <p className="text-mono text-sm text-acid mb-3">▶ JOURNAL / FIELD NOTES</p>
            <h2 className="font-display font-black uppercase italic tracking-[-0.02em] text-5xl md:text-7xl leading-[0.9]">
              Read the<br />
              <span className="text-acid">notes</span>
            </h2>
          </div>
          <Link
            to="/demo/bold/blog"
            className="hidden md:inline-flex items-center gap-3 text-mono text-sm text-bone-50 hover:text-acid transition-colors group"
            data-cursor="hover"
          >
            <span className="kinetic-spaced">ALL ENTRIES</span>
            <span aria-hidden className="h-px w-12 bg-acid transition-all duration-500 group-hover:w-20" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {list.map((p, i) => (
            <Link
              key={p.slug}
              to={`/demo/bold/blog/${p.slug}`}
              data-cursor="hover"
              className="group block bg-ink-900 border border-ink-700 hover:border-acid p-6 md:p-8 transition-colors duration-500"
            >
              <div className="flex items-baseline justify-between text-mono text-[12px] text-stone-400 mb-6">
                <span className="text-acid">
                  {String(i + 1).padStart(2, "0")} / {p.category.toUpperCase()}
                </span>
                <span>{new Date(p.date).toISOString().slice(0, 10)}</span>
              </div>
              <p className="font-display font-black uppercase italic tracking-[-0.02em] text-2xl md:text-3xl leading-[1.05] group-hover:text-acid transition-colors duration-500">
                {p.title}
              </p>
              <p className="mt-4 text-stone-400 line-clamp-3 leading-relaxed text-sm">
                {p.excerpt}
              </p>
              <div className="mt-6 pt-4 border-t border-ink-700 flex items-center justify-between">
                <span className="text-mono text-[12px] text-stone-500">
                  BY {p.author.toUpperCase()}
                </span>
                <span className="text-mono text-[12px] text-bone-50 group-hover:text-acid inline-flex items-center gap-1.5 kinetic-spaced transition-[color,letter-spacing] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
                  READ
                  <ArrowUpRight className="h-3 w-3 group-hover:rotate-45 group-hover:translate-x-1 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" strokeWidth={1.6} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
