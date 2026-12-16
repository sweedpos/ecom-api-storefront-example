import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@core/lib/cn";

/**
 * Auto-shrinks its content's font-size until it fits inside the parent.
 * The parent must constrain the height (max-height / fixed h-N), and
 * the line-height defaults to 1 for tight fit. Re-measures on resize.
 */
export function FitText({
  children,
  max = 32,
  min = 14,
  step = 1,
  lineHeight = 1.05,
  className,
  as: Tag = "p",
}: {
  children: ReactNode;
  max?: number;
  min?: number;
  step?: number;
  lineHeight?: number;
  className?: string;
  as?: keyof React.JSX.IntrinsicElements;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [size, setSize] = useState(max);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let ro: ResizeObserver | null = null;
    function measure() {
      if (!el) return;
      let s = max;
      el.style.fontSize = `${s}px`;
      // Wait one frame for layout
      requestAnimationFrame(() => {
        // Shrink while either dimension overflows so single-word labels
        // that exceed the card width also get scaled down.
        while (
          el &&
          (el.scrollHeight > el.clientHeight + 1 ||
            el.scrollWidth > el.clientWidth + 1) &&
          s > min
        ) {
          s -= step;
          el.style.fontSize = `${s}px`;
        }
        setSize(s);
      });
    }
    measure();
    ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro?.disconnect();
  }, [children, max, min, step]);

  const Element = Tag as React.ElementType;
  return (
    <Element
      ref={ref as never}
      className={cn("w-full h-full overflow-hidden block", className)}
      style={{ fontSize: `${size}px`, lineHeight }}
    >
      {children}
    </Element>
  );
}
