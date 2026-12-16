import { unsplash } from "./images";

/**
 * The first three photos appear in order in Active Offers. The remaining
 * photos provide fallbacks for additional promotions.
 */
const POOL_IDS = [
  // 0 — home lead
  "photo-1679932325207-cbb558aa2c17", // hand + plant in field
  // 1 — home supporting A
  "photo-1679932303962-79d4a4604043", // three cannabis oil bottles
  // 2 — home supporting B
  "photo-1618967635414-2a6d59ecab0c", // lighter beside ashtray
  // 3+ bonus pool for additional promos elsewhere
  "photo-1633354982358-b00bd2c61c3d", // tin / dad grass
  "photo-1649127472726-5396b1e85a31", // waffle iron + pot
  "photo-1456757014009-0614a080ff7f", // flask + dry hemp
  "photo-1698672609805-6b92b9ba607b", // neon weed sign
  "photo-1589844428386-06bba62381a5", // cigarette on floral textile
  "photo-1695326462621-2f83705ff6dc", // cigarette on money
  "photo-1677275861016-27721cfdf8ed", // cigarette on record
];

export function promoImage(
  index: number,
  opts: { w?: number; h?: number; q?: number } = {},
): string {
  const id = POOL_IDS[((index % POOL_IDS.length) + POOL_IDS.length) % POOL_IDS.length];
  return unsplash(id, { w: 1600, h: 1000, ...opts });
}

function hashSeed(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/**
 * Hash-stable cover image picked from the pool. Two different seeds
 * (category id, product id, etc.) hit different photos, but the same
 * seed always resolves to the same one across renders.
 */
export function poolImage(
  seed: string,
  opts: { w?: number; h?: number; q?: number } = {},
): string {
  return promoImage(hashSeed(seed), opts);
}
