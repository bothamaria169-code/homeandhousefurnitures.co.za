"use client";
import { Play, ZoomIn } from "lucide-react";
import { useState } from "react";
import { ProductImage } from "@/components/product/product-image";
import { Modal } from "@/components/ui/dialog";
import type { CategorySlug } from "@/lib/types";
import { cn } from "@/lib/utils";

export function Gallery({ images: photos, name, category, discount }: { images: string[]; name: string; category: CategorySlug; discount: number }) {
  const images = photos.length ? photos : [""]; // "" draws the illustration
  const [i, setI] = useState(0);
  const [origin, setOrigin] = useState<string | null>(null);
  const [zoom, setZoom] = useState(false);
  const video = i === images.length;
  const src = images[i] ?? images[0] ?? "";
  const thumb = "relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 lg:h-20 lg:w-20";
  return (
    <div className="flex flex-col gap-2 lg:sticky lg:top-28 lg:flex-row-reverse lg:self-start">
      <div className="relative -mx-3 aspect-square flex-1 overflow-hidden bg-white lg:mx-0 lg:rounded-2xl"
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`); }}
        onMouseLeave={() => setOrigin(null)}>
        {video ? (
          <div className="grid h-full place-items-center bg-ink p-6 text-center text-white"><div><Play size={40} className="mx-auto mb-2" aria-hidden /><p className="font-bold">Product video coming soon</p></div></div>
        ) : (
          <button type="button" onClick={() => setZoom(true)} aria-label={`Zoom photo ${i + 1} of ${name}`} className="absolute inset-0 cursor-zoom-in">
            <span className="absolute inset-0 transition-transform duration-200 [@media(hover:hover)]:data-[on=true]:scale-[1.8]" data-on={Boolean(origin)} style={origin ? { transformOrigin: origin } : undefined}>
              <ProductImage src={src} alt={`${name}, photo ${i + 1}`} category={category} sizes="(min-width:1024px) 45vw, 100vw" priority />
            </span>
            <span className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-white/90"><ZoomIn size={18} aria-hidden /></span>
          </button>
        )}
        {discount > 0 && <span className="pointer-events-none absolute left-0 top-0 rounded-br-2xl bg-danger-dark px-3 py-1.5 text-sm font-extrabold text-white">{discount}% OFF</span>}
      </div>
      <div className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col" role="group" aria-label="Product photos">
        {images.map((s, n) => <button key={s} type="button" onClick={() => setI(n)} aria-label={`Photo ${n + 1}`} aria-pressed={n === i} className={cn(thumb, n === i ? "border-primary" : "border-transparent")}><ProductImage src={s} alt="" category={category} sizes="80px" /></button>)}
        {/* TODO(production): add a video_url column and play it here. */}
        <button type="button" onClick={() => setI(images.length)} aria-label="Product video" aria-pressed={video} className={cn(thumb, "grid place-items-center bg-ink text-white", video ? "border-primary" : "border-transparent")}><Play size={20} /></button>
      </div>
      <Modal open={zoom} onClose={() => setZoom(false)} title={name} hideTitle className="max-w-4xl p-0"><div className="relative aspect-square w-full"><ProductImage src={src} alt={name} category={category} sizes="100vw" /></div></Modal>
    </div>
  );
}
