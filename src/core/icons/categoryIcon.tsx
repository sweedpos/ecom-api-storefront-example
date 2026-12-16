import edibles from "./categories/edibles.svg?raw";
import flower from "./categories/flower.svg?raw";
import merchandise from "./categories/merchandise.svg?raw";
import infused from "./categories/infused.svg?raw";
import accessories from "./categories/accessories.svg?raw";
import prerolls from "./categories/prerolls.svg?raw";
import tincture from "./categories/tincture.svg?raw";
import topicals from "./categories/topicals.svg?raw";
import vape from "./categories/vape.svg?raw";
import concentrate from "./categories/concentrate.svg?raw";

type IconKey =
  | "edibles"
  | "flower"
  | "merchandise"
  | "infused"
  | "accessories"
  | "prerolls"
  | "tincture"
  | "topicals"
  | "vape"
  | "concentrate";

const SOURCES: Record<IconKey, string> = {
  edibles,
  flower,
  merchandise,
  infused,
  accessories,
  prerolls,
  tincture,
  topicals,
  vape,
  concentrate,
};

// Order matters: earlier patterns take precedence so "pre-roll" wins
// over a generic "roll" match later.
const MATCHERS: Array<[RegExp, IconKey]> = [
  [/\bpre[\s-]?roll/i, "prerolls"],
  [/\bedible|gummy|gummies|chocolate|candy|brownie|cookie/i, "edibles"],
  [/\bflower|bud|nug\b/i, "flower"],
  [/\bvape|vapor|cartridge|cart\b|disposable|pen\b/i, "vape"],
  [/\bconcentrate|extract|wax|rosin|hash|shatter|dab/i, "concentrate"],
  [/\btincture|sublingual|drop\b/i, "tincture"],
  [/\btopical|balm|lotion|cream|salve/i, "topicals"],
  [/\binfused|beverage|drink|seltzer|tea\b|capsule/i, "infused"],
  [/\baccessor|grinder|paper|battery|lighter/i, "accessories"],
  [/\bmerch|apparel|tee|t-?shirt|hoodie|hat\b/i, "merchandise"],
];

/**
 * Pick the closest category icon for a free-form category / product
 * name. Used both for the bold category drum (one icon per drum card)
 * and the no-image product placeholder (icon picked from the product's
 * own category metadata). Falls back to the t-shirt merchandise glyph
 * — chosen as the neutral "generic store item" mark.
 */
export function pickCategoryIcon(name: string | null | undefined): string {
  if (!name) return SOURCES.merchandise;
  for (const [re, key] of MATCHERS) {
    if (re.test(name)) return SOURCES[key];
  }
  return SOURCES.merchandise;
}

/**
 * Inline-renders the matched SVG. Color comes from `currentColor` so
 * callers control it via Tailwind text utilities (text-acid, etc).
 * `aria-hidden` because these are decorative — the surrounding card
 * always carries the meaningful label.
 */
export function CategoryIcon({
  name,
  className,
}: {
  name?: string | null;
  className?: string;
}) {
  const svg = pickCategoryIcon(name);
  return (
    <span
      aria-hidden
      className={className}
      // SVGs ship with width/height set; CSS sizing wins via the
      // wrapper. innerHTML keeps the markup tree-shakeable into one
      // string per icon, no per-path JSX rewrite needed.
      dangerouslySetInnerHTML={{ __html: svg }}
      style={{ display: "inline-block", lineHeight: 0 }}
    />
  );
}
