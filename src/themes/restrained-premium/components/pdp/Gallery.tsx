import { useState } from "react";
import { motion } from "framer-motion";
import { imageUrl, type ImageRef } from "@core/api/models";
import { CategoryIcon } from "@core/icons/categoryIcon";
import { cn } from "@core/lib/cn";

// With a real packaging shot the frame goes solid white so studio
// images sit flush against the frame edge. With no image we paint the
// tinted bone gradient behind the category-icon placeholder.
const FRAME_BG_PHOTO = "bg-white";
const FRAME_BG_PLACEHOLDER = "bg-[image:var(--frame-bone)]";

export function Gallery({
  images = [],
  fallbackName,
}: {
  images?: ImageRef[];
  /** Used to pick the right category-icon when there's no API photo. */
  fallbackName?: string;
}) {
  const [active, setActive] = useState(0);
  const hasImages = images.length > 0;
  const main = hasImages ? imageUrl(images[active]) : undefined;

  if (!hasImages) {
    return (
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12">
          <div
            className={cn(
              "relative aspect-square overflow-hidden p-12 md:p-16 grid place-items-center text-stone-500",
              FRAME_BG_PLACEHOLDER,
            )}
          >
            <CategoryIcon
              name={fallbackName}
              className="w-1/3 h-1/3 max-w-[180px] max-h-[180px] [&>svg]:w-full [&>svg]:h-full"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-12 gap-4">
      <div className="col-span-2 hidden md:flex flex-col gap-3 items-center">
        {images.map((img, i) => (
          <button
            key={i}
            type="button"
            onMouseEnter={() => setActive(i)}
            onClick={() => setActive(i)}
            className={cn(
              "block aspect-square w-full overflow-hidden border-2 transition-colors p-2",
              FRAME_BG_PHOTO,
              active === i ? "border-ink-950" : "border-transparent",
            )}
            data-cursor="hover"
          >
            <img
              src={imageUrl(img)}
              alt=""
              className="w-full h-full object-contain"
              loading="lazy"
            />
          </button>
        ))}
      </div>
      <div className="col-span-12 md:col-span-10">
        <motion.div
          key={active}
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className={cn(
            "relative aspect-square overflow-hidden p-6 md:p-10",
            FRAME_BG_PHOTO,
          )}
        >
          <img
            src={main}
            alt=""
            className="w-full h-full object-contain"
          />
        </motion.div>
        <div className="md:hidden mt-3 flex gap-2 overflow-x-auto">
          {images.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              className={cn(
                "h-16 w-16 shrink-0 border-2 overflow-hidden p-2",
                FRAME_BG_PHOTO,
                active === i ? "border-ink-950" : "border-transparent",
              )}
            >
              <img
                src={imageUrl(img)}
                alt=""
                className="w-full h-full object-contain"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
