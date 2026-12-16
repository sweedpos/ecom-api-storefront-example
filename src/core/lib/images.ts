import { imageUrl, type ImageRef } from "@core/api/models";

/** Build an Unsplash CDN URL for a demo image. */
export function unsplash(
  photoId: string,
  opts: { w?: number; h?: number; q?: number; fit?: "crop" | "max" } = {},
): string {
  const params = new URLSearchParams();
  if (opts.w) params.set("w", String(opts.w));
  if (opts.h) params.set("h", String(opts.h));
  params.set("q", String(opts.q ?? 80));
  params.set("auto", "format");
  params.set("fm", "webp");
  params.set("fit", opts.fit ?? "crop");
  return `https://images.unsplash.com/${photoId}?${params.toString()}`;
}

/** First product image url, or `undefined` so the caller can render a swatch fallback. */
export function productImage(images: ImageRef[] | undefined): string | undefined {
  return imageUrl(images?.[0]);
}

export { imageUrl };
