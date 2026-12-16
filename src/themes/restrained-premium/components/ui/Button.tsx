import { forwardRef, type ButtonHTMLAttributes, type Ref } from "react";
import { Link, type LinkProps } from "react-router";
import { cn } from "@core/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "link";
type Size = "sm" | "md" | "lg";

// Unified "expand on hover" — every CTA on the restrained theme
// widens its tracking slightly on hover instead of translating upward.
// `uppercase tracking-[0.18em]` lives in the base so every variant
// (primary/secondary/ghost/link) shares the same typographic voice.
// The transition list explicitly enumerates the props we animate so
// adding shadow/letter-spacing here doesn't tangle with outline/box-
// shadow defaults.
// Disabled state uses solid muted colors, not `opacity` — opacity forces its own GPU
// compositing layer in Chromium, which breaks correct blending with SoftCursor's
// `mix-blend-mode: difference` overlay (the cursor goes nearly invisible over the button).
const base =
  "inline-flex items-center justify-center gap-2 select-none rounded-full transition-[background-color,color,border-color,box-shadow,letter-spacing] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] disabled:bg-stone-300 disabled:text-stone-600 disabled:border-stone-300 disabled:shadow-none disabled:cursor-not-allowed font-medium uppercase tracking-[0.18em] hover:tracking-[0.24em] whitespace-nowrap";

const variantClass: Record<Variant, string> = {
  // Solid emerald-deep — strongest accent, used for the page's main action
  primary:
    "bg-emerald-deep text-bone-50 border border-emerald-deep hover:bg-ink-950 hover:border-ink-950 shadow-[0_8px_24px_rgb(15_59_46/0.18)] hover:shadow-[0_12px_32px_rgb(10_10_10/0.22)]",
  // Outlined — supporting action next to a primary
  secondary:
    "bg-transparent text-ink-950 border border-ink-950 hover:bg-ink-950 hover:text-bone-50",
  // Tertiary text-only — for less important actions in dense areas
  ghost: "text-ink-950 border border-transparent hover:bg-ink-950/5",
  // Plain inline link with arrow — for "read more" type CTAs in copy
  link:
    "text-ink-950 border border-transparent hover:text-emerald-deep underline underline-offset-[8px] decoration-stone-400 hover:decoration-emerald-deep",
};

const sizeClass: Record<Size, string> = {
  sm: "h-11 px-5 text-base",
  md: "h-14 px-7 text-base",
  lg: "h-16 px-10 text-lg",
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
