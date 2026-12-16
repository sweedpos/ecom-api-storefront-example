import { Link } from "react-router";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { KineticText } from "@core/motion/KineticText";
import { usePromotions } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { promoImage } from "@core/lib/promoImages";

export function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", "-25%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  const saleType = useScope((s) => s.saleType);
  const { data: promosData } = usePromotions(saleType, 1, 1);
  const lead = promosData?.items?.[0];

  return (
    <section className="relative bg-ink-950 text-bone-50 overflow-hidden">
      <div
        ref={ref}
        className="relative min-h-[calc(100svh-7.25rem)] overflow-hidden"
      >
        <BackgroundGrid />
        <NoiseField />

        {/* Top spec strip */}
        <div className="absolute top-6 md:top-10 left-6 right-6 md:left-10 md:right-10 flex items-start justify-between text-mono text-[12px] text-stone-400 z-20">
          <span>
            VOL. 07
            <br />
            <span className="text-acid">DROP / 2026</span>
          </span>
          <span className="text-right">
            EDITION III
            <br />
            <span className="text-scarlet">A C T I V E</span>
          </span>
        </div>

        <motion.div
          className="absolute inset-0 px-6 md:px-10 lg:px-16"
          style={reduce ? undefined : { y: titleY, opacity }}
        >
          {/* 12-col grid lays the headline left, the promo card right.
              Keeps both columns vertically centered without overlap. */}
          <div className="h-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center pt-24 md:pt-28 pb-44 md:pb-48">
            <div className="lg:col-span-7 xl:col-span-7 lg:-ml-2 xl:-ml-4">
              <p className="text-mono text-sm text-acid mb-5">▶ HELLO / SWEED</p>
              <h1 className="sr-only">Bold Theme Demo: Sweed Dispensary Ecommerce Storefront</h1>
              <p
                aria-hidden
                className="font-display font-black uppercase tracking-[-0.04em] text-[clamp(3.5rem,11vw,12rem)] leading-[0.85] text-left"
              >
                <KineticText text="GROW" as="span" className="block" />
                <KineticText
                  text="LOUD."
                  as="span"
                  className="block italic text-acid"
                  delay={0.06}
                />
              </p>
              <p className="mt-8 text-mono text-sm md:text-base text-bone-50/70 max-w-[44ch]">
                <span className="text-acid">▶</span>&nbsp;&nbsp;CANNABIS
                &middot; SLOW GROWN &middot; SINGLE SOURCE &middot; PACIFIC NW
              </p>
              {/* Mobile: acid-filled CTA with breathing room above/below
                  so it can't disappear into the eyebrow strip. Desktop
                  keeps the editorial underline-with-bar treatment. */}
              <Link
                to="/demo/bold/products"
                className="md:hidden flex w-full items-center justify-center gap-3 mt-12 mb-6 h-14 px-7 bg-acid text-ink-950 hover:bg-bone-50 transition-colors text-mono text-sm font-bold"
                data-cursor="hover"
              >
                <span className="kinetic-spaced">SHOP THE MENU</span>
              </Link>
              <Link
                to="/demo/bold/products"
                className="hidden md:inline-flex group items-center gap-3 mt-12 text-mono text-base text-bone-50 hover:text-acid transition-colors"
                data-cursor="hover"
              >
                <span className="kinetic-spaced">SHOP THE MENU</span>
                <span aria-hidden className="h-px w-12 bg-acid transition-all duration-500 group-hover:w-20" />
              </Link>
            </div>

            <div className="lg:col-span-5 xl:col-span-5">
              <HeroPromoCard
                title={lead?.name ?? "Loyalty members get more"}
                description={
                  lead?.description ??
                  "Stack discounts on your top-shelf flower this drop. Tap in and see what's hitting this batch."
                }
                href={lead ? `/demo/bold/promotions/${lead.id}` : "/demo/bold/promotions"}
                image={promoImage(0, { w: 1400, h: 1700 })}
                badge={lead ? "FEATURED OFFER" : "ACTIVE OFFERS"}
              />
            </div>
          </div>
        </motion.div>

        <ScrollHint />
      </div>

      {/* Full-bleed marquee strip */}
      <div className="overflow-hidden border-y border-ink-700 bg-ink-900 py-5 md:py-7">
        <div className="flex animate-[hero-marquee_30s_linear_infinite] gap-12 whitespace-nowrap font-display font-black italic text-3xl md:text-5xl lg:text-7xl text-bone-50/15 will-change-transform">
          {Array.from({ length: 4 }).map((_, i) => (
            <span key={i} className="flex gap-12 shrink-0">
              <span>SLOW GROWN</span>
              <span aria-hidden className="text-acid">/</span>
              <span>SINGLE SOURCE</span>
              <span aria-hidden className="text-scarlet">/</span>
              <span>SIX-WEEK CURE</span>
              <span aria-hidden className="text-acid">/</span>
              <span>HAND TRIMMED</span>
              <span aria-hidden className="text-scarlet">/</span>
              <span>TWICE TESTED</span>
              <span aria-hidden className="text-acid">/</span>
            </span>
          ))}
        </div>
      </div>
      <style>{`@keyframes hero-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
    </section>
  );
}

function HeroPromoCard({
  title,
  description,
  href,
  image,
  badge,
}: {
  title: string;
  description: string;
  href: string;
  image: string;
  badge: string;
}) {
  return (
    <Link
      to={href}
      data-cursor="hover"
      className="group relative block aspect-[3/4] xl:aspect-[4/5] overflow-hidden border border-ink-700 hover:border-acid transition-colors duration-500"
    >
      <img
        src={image}
        alt={title}
        loading="eager"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/55 to-ink-950/15" />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-acid/0 group-hover:bg-acid/60 transition-colors duration-500"
      />
      <div className="absolute inset-0 p-6 md:p-7 flex flex-col justify-between text-bone-50">
        <div className="flex items-center justify-between text-mono text-[12px]">
          <span className="text-acid">▶ {badge}</span>
          <span className="text-stone-400">VOL. 07</span>
        </div>
        <div>
          <p className="font-display font-black uppercase italic tracking-[-0.025em] text-3xl md:text-4xl lg:text-5xl leading-[0.95] max-w-[14ch]">
            {title}
          </p>
          <p className="mt-3 text-bone-50/80 text-sm md:text-base max-w-[36ch] line-clamp-3">
            {description}
          </p>
          <span className="mt-6 inline-flex items-center gap-2 text-mono text-[12px] text-bone-50 group-hover:text-acid transition-colors">
            <span className="kinetic-spaced">EXPLORE</span>
            <ArrowUpRight className="h-4 w-4 group-hover:rotate-45 group-hover:translate-x-1 transition-transform duration-500" strokeWidth={1.6} />
          </span>
        </div>
      </div>
      <Cropmark className="top-2 left-2" rotate={0} />
      <Cropmark className="top-2 right-2" rotate={90} />
      <Cropmark className="bottom-2 left-2" rotate={-90} />
      <Cropmark className="bottom-2 right-2" rotate={180} />
    </Link>
  );
}

function Cropmark({ className, rotate }: { className: string; rotate: number }) {
  return (
    <span
      aria-hidden
      className={`absolute h-3 w-3 pointer-events-none border-acid ${className}`}
      style={{
        borderTopWidth: rotate === 0 || rotate === 90 ? 1 : 0,
        borderLeftWidth: rotate === 0 || rotate === -90 ? 1 : 0,
        borderRightWidth: rotate === 90 || rotate === 180 ? 1 : 0,
        borderBottomWidth: rotate === -90 || rotate === 180 ? 1 : 0,
      }}
    />
  );
}

function ScrollHint() {
  return (
    <div className="absolute bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 text-mono text-[12px] text-stone-400 z-10">
      <span>SCROLL ↓</span>
      <span className="block w-px h-10 bg-stone-400/40 overflow-hidden relative">
        <span className="absolute inset-x-0 top-0 h-1/2 bg-acid animate-[scroll-hint_1.6s_ease-in-out_infinite]" />
      </span>
      <style>{`@keyframes scroll-hint { 0% { transform: translateY(-100%); } 100% { transform: translateY(200%); } }`}</style>
    </div>
  );
}

function BackgroundGrid() {
  return (
    <svg
      aria-hidden
      // `overflow="hidden"` on the SVG itself + `non-scaling-stroke` on
      // the inner paths is a known WebKit/Blink combo that can paint
      // half a pixel past the SVG box. The explicit attribute + a
      // 1-unit shrink on the inner rects keeps everything inside.
      overflow="hidden"
      className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden"
      preserveAspectRatio="none"
      viewBox="0 0 1000 1000"
    >
      <defs>
        <pattern id="bold-grid-fine" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="var(--color-acid)" strokeWidth="1" strokeOpacity="0.18" vectorEffect="non-scaling-stroke" />
        </pattern>
        <pattern id="bold-grid-major" width="200" height="200" patternUnits="userSpaceOnUse">
          <path d="M 200 0 L 0 0 0 200" fill="none" stroke="var(--color-acid)" strokeWidth="1.5" strokeOpacity="0.32" vectorEffect="non-scaling-stroke" />
        </pattern>
      </defs>
      <rect width="1000" height="1000" fill="url(#bold-grid-fine)" />
      <rect width="1000" height="1000" fill="url(#bold-grid-major)" />
    </svg>
  );
}

function NoiseField() {
  return (
    <div
      aria-hidden
      className="absolute inset-0 opacity-[0.04] mix-blend-screen pointer-events-none"
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.6 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
      }}
    />
  );
}
