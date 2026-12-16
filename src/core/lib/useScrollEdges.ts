import { useEffect, useState, useCallback, type RefObject } from "react";

/**
 * Tracks the scroll position of a horizontal rail and exposes:
 *  - `canPrev` / `canNext` — booleans for showing edge fades and
 *    disabling arrow buttons at the start / end
 *  - `scrollByStride(dir)` — programmatic scroll by ~80% of the
 *    visible width, used by prev/next arrows
 *
 * Re-evaluates on every native scroll event and when the rail
 * resizes (e.g. cards load asynchronously and grow the scrollWidth).
 *
 * Keep this hook theme-agnostic — both bold-edgy and restrained-
 * premium carousels use it.
 */
export function useScrollEdges<T extends HTMLElement>(
  ref: RefObject<T | null>,
  deps: ReadonlyArray<unknown> = [],
) {
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      setCanPrev(el.scrollLeft > 4);
      setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, ...deps]);

  const scrollByStride = useCallback(
    (direction: 1 | -1) => {
      const el = ref.current;
      if (!el) return;
      // 80% of visible width, with a floor for very narrow viewports
      const stride = Math.max(320, el.clientWidth * 0.8);
      el.scrollTo({
        left: el.scrollLeft + stride * direction,
        behavior: "smooth",
      });
    },
    [ref],
  );

  return { canPrev, canNext, scrollByStride };
}
