import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { cn } from "@core/lib/cn";

export function ParallaxImage({
  src,
  alt = "",
  className,
  amount = 8,
  imgClassName,
}: {
  src: string;
  alt?: string;
  className?: string;
  /** Percentage of container height that the image will travel. */
  amount?: number;
  imgClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    [`-${amount}%`, `${amount}%`],
  );

  return (
    <div
      ref={ref}
      className={cn("relative overflow-hidden", className)}
    >
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        className={cn(
          "w-full h-full object-cover scale-[1.15]",
          imgClassName,
        )}
        style={reduce ? undefined : { y }}
      />
    </div>
  );
}
