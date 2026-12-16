import { motion, useReducedMotion } from "framer-motion";
import type { ElementType, ReactNode } from "react";
import { cn } from "@core/lib/cn";

export function KineticText({
  text,
  className,
  as: Tag = "h1",
  staggerMs = 28,
  delay = 0,
  splitBy = "word",
  once = true,
}: {
  text: string;
  className?: string;
  as?: ElementType;
  staggerMs?: number;
  delay?: number;
  splitBy?: "word" | "char";
  once?: boolean;
}): ReactNode {
  const reduce = useReducedMotion();
  const tokens =
    splitBy === "word" ? text.split(/(\s+)/) : Array.from(text);

  if (reduce) {
    return <Tag className={className}>{text}</Tag>;
  }

  const MotionTag = motion(Tag);

  return (
    <MotionTag
      className={cn("inline-block", className)}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount: 0.4 }}
      transition={{ delayChildren: delay, staggerChildren: staggerMs / 1000 }}
      variants={{
        hidden: {},
        visible: {},
      }}
    >
      {tokens.map((t, i) =>
        t.match(/^\s+$/) ? (
          <span key={i}>{t}</span>
        ) : (
          <motion.span
            key={i}
            className="inline-block"
            variants={{
              hidden: { y: "110%", opacity: 0 },
              visible: {
                y: 0,
                opacity: 1,
                transition: {
                  duration: 0.8,
                  ease: [0.16, 1, 0.3, 1],
                },
              },
            }}
          >
            <span className="inline-block">{t}</span>
          </motion.span>
        ),
      )}
    </MotionTag>
  );
}
