import { cn } from "@core/lib/cn";

/**
 * Themed edge-fade overlay for horizontal carousels. Hidden on mobile
 * so touch swipes don't read as a cut-off, fades in/out via opacity
 * when the caller toggles `visible` based on scroll position.
 */
export function FadeEdge({
  side,
  visible,
  tone,
  className,
}: {
  side: "left" | "right";
  visible: boolean;
  tone: "ink" | "bone";
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-y-0 hidden md:block w-24 transition-opacity duration-300",
        side === "left" ? "left-0 bg-gradient-to-r" : "right-0 bg-gradient-to-l",
        tone === "ink" ? "from-ink-950 to-transparent" : "from-bone-50 to-transparent",
        visible ? "opacity-100" : "opacity-0",
        className,
      )}
    />
  );
}
