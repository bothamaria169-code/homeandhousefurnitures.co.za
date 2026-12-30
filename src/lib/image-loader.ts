"use client";

const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

/** next/image loader: Cloudinary fetch when configured, else Unsplash resizing. */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }): string {
  if (src.startsWith("/")) return `${src}?w=${width}`;
  if (cloud) {
    return `https://res.cloudinary.com/${cloud}/image/fetch/f_auto,q_auto,c_limit,w_${width}/${encodeURIComponent(src)}`;
  }
  if (src.includes("images.unsplash.com")) {
    return `${src.split("?")[0]}?auto=format&fit=crop&w=${width}&q=${quality ?? 65}`;
  }
  return src;
}
