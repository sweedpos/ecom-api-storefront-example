import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

type Variant = "fade-up" | "fade" | "image-mask";

const variants = {
  "fade-up": {
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
  },
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
  },
  "image-mask": {
    initial: { clipPath: "inset(0 0 100% 0)", opacity: 0 },
    animate: { clipPath: "inset(0 0 0% 0)", opacity: 1 },
  },
};

export function RevealOnScroll({
  children,
  variant = "fade-up",
  delay = 0,
  duration = 0.7,
  amount = 0.25,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  variant?: Variant;
  delay?: number;
  duration?: number;
  amount?: number;
  className?: string;
  as?: "div" | "section" | "article" | "header" | "footer" | "li" | "ul";
}) {
  const reduce = useReducedMotion();
  const v = variants[variant];

  const Comp = motion[Tag];

  return (
    <Comp
      className={className}
      initial={reduce ? { opacity: 1 } : v.initial}
      whileInView={reduce ? { opacity: 1 } : v.animate}
      viewport={{ once: true, amount }}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {children}
    </Comp>
  );
}
