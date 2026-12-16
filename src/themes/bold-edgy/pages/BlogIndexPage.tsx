import { Link } from "react-router";
import posts from "@content/blog/posts.json";
import { RevealOnScroll } from "@core/motion/RevealOnScroll";
import { cn } from "@core/lib/cn";

type Post = {
  slug: string;
  title: string;
  excerpt: string;
  tone: "ink" | "emerald" | "bone" | "stone";
  date: string;
  author: string;
  category: string;
};

const toneClass: Record<Post["tone"], string> = {
  ink: "bg-ink-950 text-bone-50",
  // Bold's emerald-deep token is remapped to acid (lime); light-on-light
  // is illegible, so this preview tile needs the ink text variant.
  emerald: "bg-emerald-deep text-ink-950",
  bone: "bg-bone-100 text-ink-950",
  stone: "bg-stone-300/40 text-ink-950",
};

export default function BlogIndexPage() {
  return (
    <section className="container-max py-20">
      <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
        Journal
      </p>
      <h1 className="font-display text-5xl md:text-7xl mt-4 leading-[0.95] max-w-3xl">
        Field notes from the farm.
      </h1>

      <div className="mt-20 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-20">
        {(posts as Post[]).map((p, i) => (
          <RevealOnScroll key={p.slug} delay={i * 0.05}>
            <Link
              to={`/demo/bold/blog/${p.slug}`}
              className="group block"
              data-cursor="hover"
            >
              <article
                className={cn(
                  "aspect-[4/3] p-8 md:p-12 flex flex-col justify-between transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[0.99]",
                  toneClass[p.tone],
                )}
              >
                <p className="text-sm uppercase tracking-[0.3em] opacity-70">
                  {p.category} ·{" "}
                  {new Date(p.date).toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })}
                </p>
                <p className="font-display italic text-4xl md:text-5xl leading-[1.05]">
                  {p.title}
                </p>
                <p className="text-sm uppercase tracking-[0.3em] opacity-70">
                  {String(i + 1).padStart(2, "0")} — {p.author}
                </p>
              </article>
              <p className="mt-6 text-stone-600 leading-relaxed max-w-md">
                {p.excerpt}
              </p>
            </Link>
          </RevealOnScroll>
        ))}
      </div>
    </section>
  );
}
