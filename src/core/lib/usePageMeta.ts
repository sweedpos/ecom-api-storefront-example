import { useLayoutEffect } from "react";

/**
 * Sets `document.title` and the `<meta name="description">` content for the
 * duration of the mounted page, restoring the previous values on unmount —
 * same restore-on-unmount shape as `useFavicon` (only one `index.html` is
 * ever served, so per-route overrides have to be undone on navigation away).
 */
export function usePageMeta(title: string, description: string) {
  useLayoutEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const previousTitle = document.title;
    const previousDescription = meta?.content;

    document.title = title;
    if (meta) meta.content = description;

    return () => {
      document.title = previousTitle;
      if (meta && previousDescription !== undefined) meta.content = previousDescription;
    };
  }, [title, description]);
}
