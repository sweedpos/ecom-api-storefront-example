import { RevealOnScroll } from "@core/motion/RevealOnScroll";

export function Newsletter() {
  return (
    <section className="container-max py-24 border-t border-ink-950/10">
      <RevealOnScroll className="grid grid-cols-1 md:grid-cols-12 gap-12 items-end">
        <div className="md:col-span-7">
          <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
            Slow news
          </p>
          <h2 className="font-display text-4xl md:text-6xl mt-3 leading-[1.05]">
            A note when something
            <br />
            is worth saying.
          </h2>
          <p className="mt-6 max-w-md text-stone-600">
            Five or six emails a year. New cultivars, new pickup hours, the
            occasional long read from the bench.
          </p>
        </div>
        <form className="md:col-span-5">
          <div className="flex items-center border-b-2 border-ink-950">
            <input
              type="email"
              placeholder="Email address"
              className="flex-1 bg-transparent py-4 outline-none text-lg placeholder:text-stone-400"
            />
            <button
              type="button"
              className="px-5 py-2 text-sm uppercase tracking-[0.3em] hover:text-emerald-deep"
              data-cursor="hover"
            >
              Subscribe →
            </button>
          </div>
          <p className="text-sm uppercase tracking-[0.25em] text-stone-500 mt-3">
            Demo only — no email is sent or stored
          </p>
        </form>
      </RevealOnScroll>
    </section>
  );
}
