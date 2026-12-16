import { forwardRef, type ButtonHTMLAttributes, type Ref } from "react";
import { Link, type LinkProps } from "react-router";
import { cn } from "@core/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "link";
type Size = "sm" | "md" | "lg";

// "Expand on hover" — every bold CTA stretches its letter-spacing on
// hover (same kinetic-spaced gesture used in raw <Link> CTAs across
// Hero/Cart/Picker) instead of translating upward. uppercase + mono
// are baked into the base so every variant speaks the same voice, and
// whitespace-nowrap stops long labels (e.g. "Proceed to checkout")
// from wrapping inside narrow w-full buttons in the cart sidebar.
// Disabled state uses solid muted colors, not `opacity` — opacity forces its own GPU
// compositing layer in Chromium, which breaks correct blending with SoftCursor's
// `mix-blend-mode: difference` overlay (the cursor goes nearly invisible over the button).
const base =
  "inline-flex items-center justify-center gap-2 select-none transition-[background-color,color,border-color,letter-spacing] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] disabled:bg-stone-300 disabled:text-stone-500 disabled:border-stone-300 disabled:cursor-not-allowed font-medium font-mono uppercase tracking-[0.18em] hover:tracking-[0.24em] whitespace-nowrap";

const variantClass: Record<Variant, string> = {
  // Acid — primary action on the dark theme
  primary:
    "bg-acid text-ink-950 border border-acid hover:bg-bone-50 hover:border-bone-50",
  // Outlined — supporting action next to a primary
  secondary:
    "bg-transparent text-bone-50 border border-bone-50 hover:bg-bone-50 hover:text-ink-950",
  // Tertiary — for less important actions in dense areas
  ghost: "text-bone-50 border border-transparent hover:bg-bone-50/10",
  // Plain inline link
  link:
    "text-bone-50 border border-transparent hover:text-acid underline underline-offset-[8px] decoration-ink-700 hover:decoration-acid",
};

const sizeClass: Record<Size, string> = {
  sm: "h-11 px-5 text-base",
  // Primary/secondary CTAs go edge-to-edge on mobile and auto-width on
  // tablet+. Inline rows that want both buttons side-by-side wrap them
  // in a flex container with `gap-3 sm:flex-row` so w-full still works.
  md: "w-full md:w-auto h-14 px-7 text-base",
  lg: "w-full md:w-auto h-16 px-10 text-lg",
};

const linkSizeOverride: Record<Size, string> = {
  sm: "h-auto p-0 text-base",
  md: "h-auto p-0 text-base",
  lg: "h-auto p-0 text-lg",
};

type CommonProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
};

type ButtonAsButton = ButtonHTMLAttributes<HTMLButtonElement> &
  CommonProps & { as?: "button" };

type ButtonAsLink = LinkProps & CommonProps & { as: "link" };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

function classes({ variant = "primary", size = "md", className }: CommonProps) {
  return cn(
    base,
    variantClass[variant],
    variant === "link" ? linkSizeOverride[size] : sizeClass[size],
    className,
  );
}

export const Button = forwardRef<HTMLElement, ButtonProps>(function Button(
  props,
  ref,
) {
  if (props.as === "link") {
    const { as: _as, variant, size, className, ...linkProps } = props;
    void _as;
    return (
      <Link
        ref={ref as Ref<HTMLAnchorElement>}
        className={classes({ variant, size, className })}
        data-cursor="hover"
        {...linkProps}
      />
    );
  }
  const { as: _as, variant, size, className, ...btnProps } = props;
  void _as;
  return (
    <button
      ref={ref as Ref<HTMLButtonElement>}
      className={classes({ variant, size, className })}
      data-cursor="hover"
      {...btnProps}
    />
  );
});
