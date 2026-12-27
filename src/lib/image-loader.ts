"use client";

/**
 * Next/Image custom loader.
 * Unsplash is already an image CDN, so we ask it for the exact width we need
 * instead of proxying full-resolution originals through Next's optimizer
 * (which times out with 504s on large photos).
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "crop");
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 75));
    return url.toString();
  }
  // Supabase Storage / local files: served as-is (the width param is ignored by
  // the server but tells Next.js the loader is width-aware).
  return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
}
