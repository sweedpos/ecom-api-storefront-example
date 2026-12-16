import { Plus } from "lucide-react";

/**
 * Footer enrol band — acid background, brutalist email capture form.
 * The demo does not send or store the submitted email.
 */
export function Enroll() {
  return (
    <section className="bg-acid text-ink-950 py-24 md:py-32 relative overflow-hidden border-b border-ink-950">
      <div
        aria-hidden
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, transparent 0 14px, rgba(0,0,0,0.07) 14px 16px)",
        }}
      />
      <div className="container-max relative">
        <p className="text-mono text-sm mb-3">▶ ENROLL</p>
        <h2 className="font-display font-black uppercase italic tracking-[-0.03em] text-5xl md:text-8xl leading-[0.9] max-w-[18ch]">
          Get the
          <br />
          drops first.
        </h2>
        <form
          onSubmit={(e) => e.preventDefault()}
          className="mt-12 flex flex-col md:flex-row gap-3 max-w-2xl"
        >
          <label className="flex-1 flex items-center gap-3 bg-ink-950 text-bone-50 px-5 h-14 border border-ink-950">
            <span className="text-mono text-sm text-acid">▶</span>
            <input
              type="email"
              placeholder="YOUR EMAIL"
              className="flex-1 bg-transparent outline-none text-mono text-sm placeholder:text-bone-50/40"
            />
          </label>
          <button
            type="submit"
            className="group h-14 px-8 bg-ink-950 text-acid hover:bg-scarlet hover:text-bone-50 transition-colors text-mono text-sm inline-flex items-center justify-center gap-2"
            data-cursor="hover"
          >
            <span className="kinetic-spaced">ENROLL</span>
            <Plus className="h-4 w-4 group-hover:rotate-90 transition-transform duration-500" strokeWidth={2} />
          </button>
        </form>
        <p className="mt-6 text-mono text-[12px] uppercase">
          NO SPAM · UNSUBSCRIBE ANYTIME · 21+ ONLY
        </p>
      </div>
    </section>
  );
}
