import { Link } from "react-router";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { KineticText } from "@core/motion/KineticText";
import { unsplash } from "@core/lib/images";

const HERO_IMAGE = unsplash("photo-1617101815102-e5728e6685fc", {
  w: 2400,
  h: 1600,
});

export function Hero() {
  const photoRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: photoRef,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.05]);
  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  return (
    <section>
      <div
        ref={photoRef}
        className="relative min-h-[calc(100svh-7.25rem)] overflow-hidden bg-ink-950 text-bone-50"
      >
        <motion.img
          src={HERO_IMAGE}
          alt=""
          aria-hidden
          className="absolute inset-0 w-full h-full object-cover saturate-[1.1] brightness-[0.7] contrast-[1.05]"
          style={reduce ? undefined : { y, scale }}
        />
        <div className="absolute inset-0 bg-emerald-deep/35 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/30 via-transparent to-ink-950/60" />
        <GridOverlay />

        {/* Show corner labels only when there is room around the headline. */}
        <Label className="absolute top-6 left-6 md:top-10 md:left-10 hidden md:block">
          Vol. 07 — 2026
        </Label>
        <Label
          align="right"
          className="absolute top-6 right-6 md:top-10 md:right-10 hidden md:block"
        >
          Spring release
        </Label>

        <Label className="absolute bottom-24 md:bottom-32 left-6 md:left-10 hidden md:block">
          Pacific NW
        </Label>
        <Label
          align="right"
          className="absolute bottom-24 md:bottom-32 right-6 md:right-10 hidden md:block"
        >
          Slow grown
        </Label>

        <motion.div
          className="absolute inset-0 grid place-items-center px-6 md:px-12"
          style={reduce ? undefined : { y: titleY, opacity }}
        >
          <div className="text-center">
            <h1 className="sr-only">Light Theme Demo: Sweed Dispensary Ecommerce Storefront</h1>
            <p
              aria-hidden
              className="font-display italic text-[clamp(3rem,10vw,11rem)] leading-[0.95] tracking-[-0.012em] text-bone-50"
            >
              <KineticText
                text="Cannabis, considered"
                as="span"
                className="block overflow-hidden"
              />
            </p>
            <p className="mt-8 md:mt-10 text-base uppercase tracking-[0.4em] text-bone-50/80">
              Slow grown · Single source · Pacific NW
            </p>
            <Link
              to="/demo/light/products"
              className="inline-block mt-10 md:mt-14 text-base uppercase tracking-[0.35em] text-bone-50 underline underline-offset-[8px] decoration-bone-50/40 hover:decoration-bone-50 transition-[color,text-decoration-color] duration-300"
              data-cursor="hover"
            >
              Shop the catalog →
            </Link>
          </div>
        </motion.div>

        <ScrollHint />
      </div>

      <div className="overflow-hidden border-y border-ink-950/10 py-5 md:py-7">
        <div className="flex animate-[hero-marquee_42s_linear_infinite] gap-16 whitespace-nowrap font-display italic text-3xl md:text-5xl lg:text-6xl text-stone-400 will-change-transform">
          {Array.from({ length: 4 }).map((_, i) => (
            <span key={i} className="flex gap-16 shrink-0">
              <span>Slow grown</span>
              <span aria-hidden>·</span>
              <span>Single source</span>
              <span aria-hidden>·</span>
              <span>Six-week cure</span>
              <span aria-hidden>·</span>
              <span>Hand trimmed</span>
              <span aria-hidden>·</span>
              <span>Twice tested</span>
              <span aria-hidden>·</span>
            </span>
          ))}
        </div>
      </div>
      <style>{`@keyframes hero-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
    </section>
  );
}

function Label({
  children,
  className,
  align = "left",
}: {
  children: React.ReactNode;
  className?: string;
  align?: "left" | "right";
}) {
  return (
    <p
      className={
        "text-base uppercase tracking-[0.25em] text-bone-50/75 leading-relaxed " +
        (align === "right" ? "text-right " : "") +
        (className ?? "")
      }
    >
      {children}
    </p>
  );
}

function ScrollHint() {
  return (
    <div className="absolute bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 text-bone-50/60">
      <span className="text-sm uppercase tracking-[0.4em]">Scroll</span>
      <span className="block w-px h-10 bg-bone-50/40 overflow-hidden relative">
        <span className="absolute inset-x-0 top-0 h-1/2 bg-bone-50 animate-[scroll-hint_1.8s_ease-in-out_infinite]" />
      </span>
      <style>{`@keyframes scroll-hint { 0% { transform: translateY(-100%); } 100% { transform: translateY(200%); } }`}</style>
    </div>
  );
}

function GridOverlay() {
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.18]"
      preserveAspectRatio="none"
      viewBox="0 0 1000 1000"
      aria-hidden
    >
      {/* vector-effect keeps a real 1px hairline at any zoom / 4K
          rendering, instead of scaling 0.6 user units (which can
          sub-pixel away on retina). */}
      <line x1="333.3" y1="0" x2="333.3" y2="1000" stroke="var(--color-bone-50)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <line x1="666.6" y1="0" x2="666.6" y2="1000" stroke="var(--color-bone-50)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <line x1="0" y1="280" x2="1000" y2="280" stroke="var(--color-bone-50)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <line x1="0" y1="720" x2="1000" y2="720" stroke="var(--color-bone-50)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
