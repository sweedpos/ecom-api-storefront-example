import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { motion, useReducedMotion } from "framer-motion";
import { useCategories } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { FitText } from "@core/motion/FitText";
import { CategoryIcon } from "@core/icons/categoryIcon";
import { cn } from "@core/lib/cn";

const RADIUS_DESKTOP = 560;
// Drum geometry note: with 12 cards at 30° apart, the chord between
// adjacent cards is 2·R·sin(15°) ≈ 0.518·R. The mobile card width has
// to stay below that chord or the cards overlap. 440 ↔ card width 228
// is the tightest combo without overlap. Names still fit because we
// pinned `mb-3` at the bottom and lifted the icon offset.
const RADIUS_MOBILE = 440;
const AUTO_ROT_DEG_PER_SEC = 6;
const WHEEL_SENSITIVITY = 0.45;
// "Magnet" zone: while the front-most card sits within ±MAG_ZONE_DEG of
// the camera, auto-rotation slows to MAG_DAMPING × normal speed so the
// card visibly lingers — gives a soft snap feel without breaking flow.
const MAG_ZONE_DEG = 6;
const MAG_DAMPING = 0.18;

function useRadius() {
  const [radius, setRadius] = useState(RADIUS_DESKTOP);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setRadius(mq.matches ? RADIUS_MOBILE : RADIUS_DESKTOP);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return radius;
}

/**
 * 3D horizontal cylinder of category cards. Drag to rotate, idle
 * auto-spins, click on a card lands on its catalog filter.
 *
 * Rendered with CSS 3D transforms — no WebGL — so it stays light
 * (no Three.js) but reads as the same paddle-wheel feel.
 */
export function CategoryDrum() {
  const saleType = useScope((s) => s.saleType);
  const { data, isPending } = useCategories(saleType);
  const cats = useMemo(() => (data?.items ?? []).slice(0, 12), [data]);
  const reduce = useReducedMotion();
  const RADIUS = useRadius();

  const stageRef = useRef<HTMLDivElement>(null);
  const [angle, setAngle] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const dragRef = useRef({
    active: false,
    startX: 0,
    startAngle: 0,
    moved: false,
    pid: 0,
  });
  const [paused, setPaused] = useState(false);

  // Idle auto-rotation with magnetism — speed dips in the snap zone so
  // the front-most card hangs around long enough to read.
  useEffect(() => {
    if (reduce || paused) return;
    if (cats.length === 0) return;
    const stepDeg = 360 / cats.length;
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = (t - last) / 1000;
      last = t;
      setAngle((a) => {
        // Front-most visible angle, in (-step/2, step/2)
        const front = ((a % stepDeg) + stepDeg + stepDeg / 2) % stepDeg - stepDeg / 2;
        const inZone = Math.abs(front) < MAG_ZONE_DEG;
        const speed = inZone ? AUTO_ROT_DEG_PER_SEC * MAG_DAMPING : AUTO_ROT_DEG_PER_SEC;
        return a + speed * dt;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduce, paused, cats.length]);

  // Wheel scroll → rotate (active only while pointer is over the drum)
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let cooldown: ReturnType<typeof setTimeout> | null = null;
    function onWheel(e: WheelEvent) {
      // Take whichever delta is dominant — trackpad horizontal swipes
      // already deliver deltaX, mouse wheel sends deltaY.
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (delta === 0) return;
      e.preventDefault();
      setPaused(true);
      setAngle((a) => a + delta * WHEEL_SENSITIVITY);
      if (cooldown) clearTimeout(cooldown);
      cooldown = setTimeout(() => setPaused(false), 800);
    }
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      if (cooldown) clearTimeout(cooldown);
    };
  }, []);

  // Drag to rotate
  function onPointerDown(e: React.PointerEvent) {
    if (e.button !== 0) return;
    dragRef.current.active = true;
    dragRef.current.startX = e.clientX;
    dragRef.current.startAngle = angle;
    dragRef.current.moved = false;
    dragRef.current.pid = e.pointerId;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setPaused(true);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 4) dragRef.current.moved = true;
    setAngle(dragRef.current.startAngle + dx * 0.45);
  }
  function release(e: React.PointerEvent) {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    try {
      (e.target as Element).releasePointerCapture?.(dragRef.current.pid);
    } catch {
      /* ignore */
    }
    setTimeout(() => setPaused(false), 600);
  }

  // Suppress link click if user dragged
  function maybeSuppressClick(e: React.MouseEvent) {
    if (dragRef.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      dragRef.current.moved = false;
    }
  }

  if (isPending || cats.length === 0) {
    return (
      <div className="relative h-[420px] flex items-center justify-center">
        <div className="text-mono text-xs text-stone-500 animate-[acid-flicker_1s_ease-in-out_infinite]">
          ▶ LOADING DRUM
        </div>
      </div>
    );
  }

  const step = 360 / cats.length;

  return (
    <div
      ref={stageRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={release}
      onPointerCancel={release}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        setHovered(null);
      }}
      className="relative h-[420px] md:h-[500px] select-none cursor-grab active:cursor-grabbing"
      style={{ perspective: "1600px", touchAction: "pan-y" }}
    >
      <motion.div
        className="absolute inset-0"
        style={{
          transformStyle: "preserve-3d",
          transform: `translateZ(-${RADIUS}px) rotateY(${angle}deg)`,
        }}
        transition={{ type: "tween", duration: 0.0 }}
      >
        {cats.map((c, i) => {
          const theta = step * i;
          // Compute the visible angle of THIS card relative to camera
          const visibleAngle = ((theta + angle) % 360 + 540) % 360 - 180;
          const isFront = Math.abs(visibleAngle) < step;
          // "In the snap zone" — card is centered enough to highlight
          const inZone = Math.abs(visibleAngle) < MAG_ZONE_DEG;
          const isHover = hovered === i;
          // Slight magnetic pull along Z when the card is in zone, so it
          // appears to lean toward the camera frame momentarily.
          const zPull = inZone ? 18 : 0;
          return (
            <Link
              key={c.id}
              to={`/demo/bold/categories/${c.id}`}
              data-cursor="hover"
              draggable={false}
              onClick={maybeSuppressClick}
              onMouseEnter={() => setHovered(i)}
              className={cn(
                "absolute top-1/2 left-1/2 w-56 h-64 md:w-80 md:h-96 -mt-32 md:-mt-48 -ml-28 md:-ml-40",
                "border bg-ink-900",
                "transition-[border-color,background-color,box-shadow,transform] duration-300 ease-out",
                isHover || inZone
                  ? "border-acid bg-ink-800 shadow-[0_0_80px_rgb(168_255_54/0.28)] scale-[1.03]"
                  : "border-ink-700",
              )}
              style={{
                transform: `rotateY(${theta}deg) translateZ(${RADIUS + zPull}px)`,
                backfaceVisibility: "hidden",
                opacity: isFront ? 1 : 0.55,
              }}
            >
              <DrumCard
                index={i}
                name={c.name}
                count={c.children?.length}
                accent="acid"
                isFront={isFront}
                isActive={inZone || isHover}
              />
            </Link>
          );
        })}
      </motion.div>

      {/* Drag hint */}
      <p className="absolute bottom-3 left-1/2 -translate-x-1/2 text-mono text-[12px] text-stone-500 pointer-events-none">
        ◀ DRAG TO ROTATE ▶
      </p>
    </div>
  );
}

function DrumCard({
  index,
  name,
  count,
  accent,
  isFront,
  isActive,
}: {
  index: number;
  name: string;
  count?: number;
  accent: "acid" | "scarlet";
  isFront: boolean;
  isActive: boolean;
}) {
  const accentClass = accent === "acid" ? "text-acid" : "text-scarlet";
  return (
    <div className="relative w-full h-full p-5 flex flex-col overflow-hidden">
      {/* Cropmarks */}
      <Cropmark className="top-2 left-2" rotate={0} accent={accent} />
      <Cropmark className="top-2 right-2" rotate={90} accent={accent} />
      <Cropmark className="bottom-2 left-2" rotate={-90} accent={accent} />
      <Cropmark className="bottom-2 right-2" rotate={180} accent={accent} />

      <div className="flex items-baseline justify-between text-mono text-[12px] text-stone-400">
        <span className={accentClass}>
          {String(index + 1).padStart(2, "0")} /
        </span>
        {count !== undefined && count > 0 && (
          <span>+{count} SUB</span>
        )}
      </div>

      {/* Category glyph — smaller on mobile so the title below has room
          to render at a legible size without clipping under the ENTER
          row. Icons line up at the same Y across every drum card. */}
      <div
        className={cn(
          "flex items-center justify-center pt-4 md:pt-8 transition-colors duration-300",
          isActive ? "text-acid" : "text-acid/60",
        )}
      >
        <CategoryIcon
          name={name}
          className="w-16 h-16 md:w-28 md:h-28 [&>svg]:w-full [&>svg]:h-full"
        />
      </div>

      <div className="flex-1" />

      {/* Title — sits flush against the ENTER row. FitText min is low
          enough to fit long words like NEW CANNABIS INFUSED inside the
          224px-wide mobile card without clipping. */}
      <div
        className={cn(
          "transition-colors duration-300 mb-3",
          isActive
            ? "text-acid"
            : isFront
              ? "text-bone-50"
              : "text-bone-50/80",
        )}
      >
        <FitText
          className="font-display font-black uppercase italic tracking-[-0.025em] text-center"
          max={44}
          min={14}
          lineHeight={0.95}
        >
          {name}
        </FitText>
      </div>

      <div className="flex items-center justify-between text-mono text-[12px]">
        <span className={cn("transition-colors duration-300", isActive ? "text-acid" : accentClass)}>
          ▶ ENTER
        </span>
        <span className="text-stone-500">CAT_{index}</span>
      </div>
    </div>
  );
}

function Cropmark({
  className,
  rotate,
  accent,
}: {
  className: string;
  rotate: number;
  accent: "acid" | "scarlet";
}) {
  const color = accent === "acid" ? "var(--color-acid)" : "var(--color-scarlet)";
  return (
    <span
      aria-hidden
      className={cn("absolute h-2.5 w-2.5 pointer-events-none", className)}
      style={{
        borderColor: color,
        borderTopWidth: rotate === 0 || rotate === 90 ? 1 : 0,
        borderLeftWidth: rotate === 0 || rotate === -90 ? 1 : 0,
        borderRightWidth: rotate === 90 || rotate === 180 ? 1 : 0,
        borderBottomWidth: rotate === -90 || rotate === 180 ? 1 : 0,
        borderStyle: "solid",
      }}
    />
  );
}
