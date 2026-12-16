import { Link } from "react-router";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import posts from "@content/blog/posts.json";
import { RevealOnScroll } from "@core/motion/RevealOnScroll";
import { promoImage } from "@core/lib/promoImages";
import { useDragScroll } from "@core/lib/useDragScroll";
import { useScrollEdges } from "@core/lib/useScrollEdges";
import { FadeEdge } from "@core/lib/FadeEdge";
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
  // emerald-deep is remapped to acid in bold — needs dark text for contrast.
  emerald: "bg-emerald-deep text-ink-950",
  bone: "bg-bone-100 text-ink-950",
  stone: "bg-stone-300/40 text-ink-950",
};

const toneOverlay: Record<Post["tone"], string> = {
  ink: "bg-ink-950",
  emerald: "bg-emerald-deep",
  bone: "bg-bone-100",
  stone: "bg-stone-300/60",
};

function fmtDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

/**
 * Each slide links to a post from `content/blog/posts.json`. Hovering reveals
 * a photo behind the text and an arrow in the corner.
 */
export function LookbookCarousel() {
  const ref = useDragScroll<HTMLDivElement>();
  const list = (posts as Post[]).slice(0, 6);
  const { canPrev, canNext, scrollByStride: scrollBy } = useScrollEdges(ref);

  return (
    <section className="py-32 container-max">
      <div className="flex items-baseline justify-between mb-10 gap-6">
        <RevealOnScroll>
          <h2 className="font-display text-4xl md:text-6xl">
            From the journal
          </h2>
        </RevealOnScroll>
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/demo/bold/blog"
            className="hidden md:inline text-base text-stone-500 hover:text-emerald-deep underline underline-offset-4 decoration-stone-300 hover:decoration-emerald-deep"
          >
            Read all →
          </Link>
          <button
            onClick={() => scrollBy(-1)}
            aria-label="Previous"
            className="h-12 w-12 grid place-items-center rounded-full border border-ink-700 hover:bg-ink-950 hover:text-bone-50 transition-colors"
            data-cursor="hover"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.4} />
          </button>
          <button
            onClick={() => scrollBy(1)}
            aria-label="Next"
            className="h-12 w-12 grid place-items-center rounded-full border border-ink-700 hover:bg-ink-950 hover:text-bone-50 transition-colors"
            data-cursor="hover"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.4} />
          </button>
        </div>
      </div>

      <div className="relative -mr-6 md:mr-0">
      <div
        ref={ref}
        className="overflow-x-auto scroll-smooth snap-x snap-mandatory cursor-grab [&[data-grabbing=true]]:cursor-grabbing [&[data-grabbing=true]]:scroll-auto select-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        <div className="flex gap-6 pb-2">
          {list.map((post, i) => (
            <RevealOnScroll
              key={post.slug}
              delay={i * 0.04}
              variant="fade-up"
              className="snap-start shrink-0 carousel-card-width"
            >
              <Link
                to={`/demo/bold/blog/${post.slug}`}
                data-cursor="hover"
                draggable={false}
                className={cn(
                  "relative block aspect-[3/4] overflow-hidden group",
                  toneClass[post.tone],
                )}
              >
                <img
                  src={promoImage(i + 3, { w: 900, h: 1200 })}
                  alt=""
                  loading="lazy"
                  draggable={false}
                  className="absolute inset-0 w-full h-full object-cover scale-110 opacity-0 group-hover:opacity-100 group-hover:scale-100 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                />
                <div
                  className={cn(
                    "absolute inset-0 transition-opacity duration-700 opacity-100 group-hover:opacity-55",
                    toneOverlay[post.tone],
                  )}
                />
                <div className="relative z-10 h-full p-8 md:p-10 flex flex-col justify-between">
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="text-sm uppercase tracking-[0.3em] opacity-70">
                      {post.category}
                    </p>
                    <p className="text-sm uppercase tracking-[0.25em] opacity-60">
                      {fmtDate(post.date)}
                    </p>
                  </div>
                  <p className="font-display text-3xl md:text-4xl italic leading-[1.05]">
                    {post.title}
                  </p>
                  <div className="space-y-3">
                    <p className="text-base leading-relaxed opacity-90 line-clamp-3">
                      {post.excerpt}
                    </p>
                    <p className="flex items-center gap-3 text-sm">
                      <span className="opacity-70">By {post.author}</span>
                      <span className="ml-auto inline-flex items-center gap-1 group-hover:text-bone-50">
                        Read <ArrowUpRight className="h-4 w-4" strokeWidth={1.4} />
                      </span>
                    </p>
                  </div>
                </div>
              </Link>
            </RevealOnScroll>
          ))}
        </div>
      </div>
      <FadeEdge side="left" visible={canPrev} tone="ink" />
      <FadeEdge side="right" visible={canNext} tone="ink" />
      </div>
    </section>
  );
}
