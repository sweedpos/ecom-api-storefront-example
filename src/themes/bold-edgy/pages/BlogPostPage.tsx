import { useState } from "react";
import { Link, useParams } from "react-router";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, Link as LinkIcon } from "lucide-react";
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
  ink: "bg-ink-900 text-bone-50 border-b border-ink-700",
  // Bold remaps emerald-deep → acid (bright lime). Light-on-light is
  // illegible, so this tone needs the dark-ink text variant.
  emerald: "bg-emerald-deep text-ink-950 border-b border-ink-700",
  bone: "bg-bone-100 text-ink-950 border-b border-ink-700",
  stone: "bg-stone-300/40 text-ink-950 border-b border-ink-700",
};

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
    <article className="bg-ink-950 text-bone-50">
      <header className={cn("py-24 md:py-32", toneClass[post.tone])}>
        <div className="container-max">
          <p className="text-mono text-[12px] uppercase tracking-[0.3em] opacity-70">
            ▶ {post.category} ·{" "}
            {new Date(post.date).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}{" "}
            · {minutes} MIN READ
          </p>
          <h1 className="font-display font-black uppercase italic text-[clamp(3rem,9vw,9rem)] leading-[0.95] mt-6 max-w-[18ch] tracking-[-0.025em] pr-4">
            {post.title}
          </h1>
          <p className="mt-10 text-mono text-[12px] uppercase tracking-[0.3em] opacity-70">
            BY {post.author}
          </p>
        </div>
      </header>

      <div className="container-max py-20 max-w-2xl">
        <p className="font-display italic text-bone-50/85 text-lg mb-10 max-w-xl">
          {post.excerpt}
        </p>
        <div className="prose-content text-lg leading-relaxed text-bone-50/85 space-y-6">
          <ReactMarkdown
            components={{
              p: ({ children }) => <p>{children}</p>,
              h2: ({ children }) => (
                <h2 className="font-display font-black uppercase italic text-3xl mt-12 mb-4 text-bone-50">
                  {children}
                </h2>
              ),
              em: ({ children }) => <em className="italic">{children}</em>,
              strong: ({ children }) => (
                <strong className="text-acid font-bold">{children}</strong>
              ),
            }}
          >
            {post.body}
          </ReactMarkdown>
        </div>

        <ShareBar title={post.title} />
        <AuthorBio name={post.author} />

        <Link
          to="/demo/bold/blog"
          data-cursor="hover"
          className="group inline-flex items-center gap-3 mt-16 text-mono text-[12px] uppercase tracking-[0.3em] text-bone-50 hover:text-acid transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-1" strokeWidth={1.6} />
          All notes
        </Link>
      </div>

      {related.length > 0 && (
        <section className="bg-ink-950 border-t border-ink-700 py-20">
          <div className="container-max max-w-5xl">
            <p className="text-mono text-[12px] uppercase tracking-[0.3em] text-acid mb-4">
              ▶ KEEP READING
            </p>
            <h2 className="font-display font-black italic uppercase tracking-[-0.02em] text-3xl md:text-5xl mb-10">
              Notes from the bench
            </h2>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((p) => (
                <li key={p.slug}>
                  <Link
                    to={`/demo/bold/blog/${p.slug}`}
                    data-cursor="hover"
                    className={cn(
                      "block aspect-[4/5] p-6 transition-transform duration-500 hover:scale-[0.99]",
                      toneClass[p.tone],
                    )}
                  >
                    <p className="text-mono text-[12px] uppercase tracking-[0.3em] opacity-70">
                      {p.category}
                    </p>
                    <p className="font-display font-black italic uppercase text-2xl md:text-3xl leading-[0.95] mt-12 tracking-[-0.02em]">
                      {p.title}
                    </p>
                    <p className="mt-auto text-mono text-[12px] uppercase tracking-[0.25em] opacity-70 pt-12">
                      BY {p.author}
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
    <div className="mt-16 pt-8 border-t border-ink-700 flex items-center gap-4 flex-wrap">
      <span className="text-mono text-[12px] uppercase tracking-[0.3em] text-stone-400">
        SHARE
      </span>
      <a
        href={xHref}
        target="_blank"
        rel="noreferrer"
        data-cursor="hover"
        className="text-mono text-[12px] uppercase tracking-[0.25em] hover:text-acid transition-colors"
      >
        ON X
      </a>
      <button
        type="button"
        onClick={copyLink}
        data-cursor="hover"
        className="inline-flex items-center gap-2 text-mono text-[12px] uppercase tracking-[0.25em] hover:text-acid transition-colors"
      >
        <LinkIcon className="h-3.5 w-3.5" strokeWidth={1.6} />
        {copied ? "COPIED" : "COPY LINK"}
      </button>
    </div>
  );
}

function AuthorBio({ name }: { name: string }) {
  return (
    <aside className="mt-12 pt-8 border-t border-ink-700 flex items-start gap-5">
      <div
        aria-hidden
        className="shrink-0 h-14 w-14 bg-acid text-ink-950 grid place-items-center font-display font-black italic text-2xl"
      >
        {name.charAt(0)}
      </div>
      <div>
        <p className="font-display font-black italic uppercase text-xl tracking-[-0.02em]">
          {name}
        </p>
        <p className="mt-1 text-mono text-[12px] uppercase tracking-[0.25em] text-acid">
          FIELD CORRESPONDENT
        </p>
        <p className="mt-3 text-bone-50/80 text-base leading-relaxed max-w-md">
          Writes notes from the farm — cultivation, cure, and the small
          decisions that compound across a season.
        </p>
      </div>
    </aside>
  );
}
