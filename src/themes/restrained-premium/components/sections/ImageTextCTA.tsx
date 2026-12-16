import { Button } from "@restrained/components/ui/Button";
import { RevealOnScroll } from "@core/motion/RevealOnScroll";

export function ImageTextCTA() {
  return (
    <section className="container-max py-32 grid grid-cols-1 md:grid-cols-12 gap-12 items-end">
      <RevealOnScroll className="md:col-span-7" variant="fade-up">
        <p className="font-display text-[clamp(3rem,8vw,7rem)] leading-[0.95] max-w-[14ch]">
          We grow only as much as the
          <span className="italic text-emerald-deep"> land asks for</span>
        </p>
        <div className="mt-12 flex flex-wrap items-center gap-4">
          <Button as="link" to="/demo/light/about" variant="primary" size="lg">
            Read the story
          </Button>
          <Button as="link" to="/demo/light/products" variant="secondary" size="lg">
            Shop the catalog
          </Button>
        </div>
      </RevealOnScroll>
      <RevealOnScroll
        className="md:col-span-4 md:col-start-9 md:border-l md:border-ink-950/15 md:pl-10"
        delay={0.05}
      >
        <p className="text-stone-700 leading-relaxed text-lg">
          Two rooms next door have been sitting empty since 2024. We could fill
          them, double the menu, and ride the year. We've decided that the
          relationship to the plant is the discipline — and that small-batch is
          a discipline, not a size.
        </p>
      </RevealOnScroll>
    </section>
  );
}
