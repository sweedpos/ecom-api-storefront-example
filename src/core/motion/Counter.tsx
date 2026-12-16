import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { useEffect, useRef } from "react";
import { cn } from "@core/lib/cn";

/**
 * Animates the leading numeric portion of `value` from 0 to its target the
 * first time it scrolls into view. Anything around the number — `%`, `+`,
 * ` wk`, etc. — is preserved in place.
 *
 * Examples:
 *   <Counter value="94%" />
 *   <Counter value="6 wk" />
 *   <Counter value="200k+" />
 */
export function Counter({
  value,
  className,
  duration = 1.6,
}: {
  value: string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduce = useReducedMotion();
  const m = parseLeadingNumber(value);

  const mv = useMotionValue(0);
  const text = useTransform(mv, (n) => formatNumber(n, m?.decimals ?? 0));

  useEffect(() => {
    if (!m) return;
    if (reduce) {
      mv.set(m.target);
      return;
    }
    if (!inView) return;
    const controls = animate(mv, m.target, {
      duration,
      ease: [0.16, 1, 0.3, 1],
    });
    return () => controls.stop();
  }, [inView, m?.target, duration, reduce, mv, m]);

  if (!m) {
    return (
      <span ref={ref} className={className}>
        {value}
      </span>
    );
  }

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {m.prefix}
      <motion.span>{text}</motion.span>
      {m.suffix}
    </span>
  );
}

function parseLeadingNumber(input: string):
  | {
      target: number;
      prefix: string;
      suffix: string;
      decimals: number;
    }
  | null {
  const match = input.match(/^(\D*)([\d]+(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const [, prefix, num, suffix] = match;
  const decimals = num.includes(".") ? num.split(".")[1].length : 0;
  return {
    target: Number(num),
    prefix,
    suffix,
    decimals,
  };
}

function formatNumber(n: number, decimals: number) {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}
