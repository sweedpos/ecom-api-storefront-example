import { useState } from "react";
import { Link, useParams } from "react-router";
import ReactMarkdown from "react-markdown";
import { Link as LinkIcon } from "lucide-react";
import posts from "@content/blog/posts.json";
import NotFoundPage from "./NotFoundPage";
import { cn } from "@core/lib/cn";

type Post = {
  slug: string;
  title: string;
  excerpt: string;
  tone: "ink" | "emerald" | "bone" | "stone";
  date: string;
  author: string;
  category: string;
  body: string;
};

const toneClass: Record<Post["tone"], string> = {
  ink: "bg-ink-950 text-bone-50",
  emerald: "bg-emerald-deep text-bone-50",
  bone: "bg-bone-100 text-ink-950",
  stone: "bg-stone-300/40 text-ink-950",
};

// Average adult reading speed for editorial copy ~ 220 wpm. Round up so
// a 1.4-min read prints as "2 min read" — under-promise, over-deliver.
function readingMinutes(body: string): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = (posts as Post[]).find((p) => p.slug === slug);
  if (!post) return <NotFoundPage />;

  const minutes = readingMinutes(post.body);
  const related = (posts as Post[])
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);

  return (
    <article>
      <header
        className={cn(
          "container-max-bleed py-24 md:py-32",
          toneClass[post.tone],
        )}
      >
        <div className="container-max">
          <p className="text-sm uppercase tracking-[0.3em] opacity-70">
            {post.category} ·{" "}
            {new Date(post.date).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}{" "}
            · {minutes} min read
          </p>
          <h1 className="font-display italic text-[clamp(3rem,9vw,9rem)] leading-[0.95] mt-6 max-w-[18ch]">
            {post.title}
          </h1>
          <p className="mt-10 text-sm uppercase tracking-[0.3em] opacity-70">
            By {post.author}
          </p>
        </div>
      </header>

      <div className="container-max py-20 max-w-2xl">
        <p className="text-stone-500 text-lg italic font-display mb-10 max-w-xl">
          {post.excerpt}
        </p>
        <div className="prose-content text-lg leading-relaxed text-stone-800 space-y-6">
          <ReactMarkdown
            components={{
              p: ({ children }) => <p>{children}</p>,
              h2: ({ children }) => (
                <h2 className="font-display text-3xl mt-12 mb-4">{children}</h2>
              ),
              em: ({ children }) => <em className="italic">{children}</em>,
            }}
          >
            {post.body}
          </ReactMarkdown>
        </div>

        <ShareBar title={post.title} />
        <AuthorBio name={post.author} />

        <Link
          to="/demo/light/blog"
          className="inline-block mt-16 text-sm uppercase tracking-[0.3em] text-stone-500 hover:text-ink-950"
          data-cursor="hover"
        >
          ← All notes
        </Link>
      </div>

      {related.length > 0 && (
        <section className="bg-bone-100 py-20">
          <div className="container-max max-w-5xl">
            <p className="text-sm uppercase tracking-[0.3em] text-stone-500 mb-6">
              Keep reading
            </p>
            <h2 className="font-display text-3xl md:text-4xl mb-10">
              Notes from the bench
            </h2>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((p) => (
                <li key={p.slug}>
                  <Link
                    to={`/demo/light/blog/${p.slug}`}
                    data-cursor="hover"
                    className={cn(
                      "block aspect-[4/5] p-6 transition-transform duration-500 hover:scale-[0.99]",
                      toneClass[p.tone],
                    )}
                  >
                    <p className="text-sm uppercase tracking-[0.3em] opacity-70">
                      {p.category}
                    </p>
                    <p className="font-display italic text-2xl md:text-3xl leading-[1.05] mt-12">
                      {p.title}
                    </p>
                    <p className="mt-auto text-sm uppercase tracking-[0.25em] opacity-70 pt-12">
                      By {p.author}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </article>
  );
}

function ShareBar({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? window.location.href : "";
  function copyLink() {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }
  const xHref = `https://x.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;
  return (
    <div className="mt-16 pt-8 border-t border-ink-950/10 flex items-center gap-4 flex-wrap">
      <span className="text-sm uppercase tracking-[0.3em] text-stone-500">
        Share
      </span>
      <a
        href={xHref}
        target="_blank"
        rel="noreferrer"
        data-cursor="hover"
        className="text-sm uppercase tracking-[0.25em] underline underline-offset-4 decoration-stone-300 hover:decoration-emerald-deep hover:text-emerald-deep transition-colors"
      >
        On X
      </a>
      <button
        type="button"
        onClick={copyLink}
        data-cursor="hover"
        className="inline-flex items-center gap-2 text-sm uppercase tracking-[0.25em] underline underline-offset-4 decoration-stone-300 hover:decoration-emerald-deep hover:text-emerald-deep transition-colors"
      >
        <LinkIcon className="h-3.5 w-3.5" strokeWidth={1.6} />
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}

function AuthorBio({ name }: { name: string }) {
  return (
    <aside className="mt-12 pt-8 border-t border-ink-950/10 flex items-start gap-5">
      <div
        aria-hidden
        className="shrink-0 h-14 w-14 rounded-full bg-emerald-deep text-bone-50 grid place-items-center font-display italic text-2xl"
      >
        {name.charAt(0)}
      </div>
      <div>
        <p className="font-display text-xl">{name}</p>
        <p className="mt-1 text-sm uppercase tracking-[0.25em] text-stone-500">
          Field correspondent
        </p>
        <p className="mt-3 text-stone-700 text-base leading-relaxed max-w-md">
          Writes notes from the farm — cultivation, cure, and the small
          decisions that compound across a season.
        </p>
      </div>
    </aside>
  );
}
