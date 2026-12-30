"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CategorySlug } from "@/lib/types";
import { cn } from "@/lib/utils";
import { FurnitureArt } from "./furniture-art";

const blur =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4IDgiPjxyZWN0IHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiNlY2VjZWMiLz48L3N2Zz4=";

interface Props { src: string; alt: string; category: CategorySlug; sizes: string; priority?: boolean; className?: string }

/** Fills its (relative, sized) parent. Swaps to a drawing if the photo fails. */
export function ProductImage({ src, alt, category, sizes, priority, className }: Props) {
  const ref = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState<string | null>(null);
  // An image can fail before React attaches onError, so check once on mount too.
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(src);
  }, [src]);

  if (!src || failed === src) {
    return <span role={alt ? "img" : undefined} aria-label={alt || undefined} className={cn("absolute inset-0 block", className)}><FurnitureArt category={category} className="h-full w-full" /></span>;
  }
  return (
    <Image ref={ref} src={src} alt={alt} fill sizes={sizes} priority={priority ?? false} placeholder="blur" blurDataURL={blur}
      onError={() => setFailed(src)} className={cn("object-cover", className)} />
  );
}
