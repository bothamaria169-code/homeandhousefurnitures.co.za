"use client";
import { BadgeCheck, MessageSquare } from "lucide-react";
import { useState } from "react";
import { Stars } from "@/components/product/bits";
import { ProductImage } from "@/components/product/product-image";
import { Button } from "@/components/ui/button";
import type { CategorySlug, Product, Review } from "@/lib/types";
import { fullDate } from "@/lib/utils";

export function Reviews({ product, reviews, category }: { product: Product; reviews: Review[]; category: CategorySlug }) {
  const [filter, setFilter] = useState<number | "photo" | null>(null);
  const [all, setAll] = useState(false);
  if (!reviews.length) {
    return <section id="reviews" className="rounded-xl bg-white p-6 text-center"><MessageSquare className="mx-auto mb-2 text-ink-muted" aria-hidden /><h2 className="text-lg">No reviews yet</h2><p className="text-ink-muted">Be the first to tell us how it looks in your home.</p></section>;
  }
  const list = reviews.filter((r) => filter === null || (filter === "photo" ? r.images.length > 0 : r.rating === filter));
  const shown = all ? list : list.slice(0, 4);
  return (
    <section id="reviews" aria-label="Reviews" className="scroll-mt-32 rounded-xl bg-white p-4">
      <h2 className="mb-3 text-lg">Reviews</h2>
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <div>
          <div className="flex items-center gap-3"><span className="price text-5xl">{product.rating.toFixed(1)}</span><div><Stars value={product.rating} size={16} /><p className="text-xs text-ink-muted">{product.review_count.toLocaleString("en-US")} ratings</p></div></div>
          <ul className="mt-3">
            {[5, 4, 3, 2, 1].map((n) => {
              const share = Math.round((reviews.filter((r) => r.rating === n).length / reviews.length) * 100);
              return (
                <li key={n}><button type="button" aria-pressed={filter === n} onClick={() => setFilter(filter === n ? null : n)} className="flex min-h-7 w-full items-center gap-2 rounded text-xs hover:bg-surface aria-pressed:font-bold">
                  <span className="w-6 text-left">{n}★</span><span className="h-2 flex-1 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-[#F5A300]" style={{ width: `${share}%` }} /></span><span className="w-9 text-right tabular-nums">{share}%</span>
                </button></li>
              );
            })}
          </ul>
          <p className="mt-1 text-2xs text-ink-muted">Bars cover the {reviews.length} latest written reviews.</p>
          <Button size="sm" variant={filter === "photo" ? "dark" : "outline"} aria-pressed={filter === "photo"} className="mt-3" onClick={() => setFilter(filter === "photo" ? null : "photo")}>With photos</Button>
        </div>
        <div>
          {!list.length && <p className="py-8 text-center text-ink-muted">No recent reviews match that filter.</p>}
          <ul className="divide-y divide-line">
            {shown.map((r) => (
              <li key={r.id} className="py-3 first:pt-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs"><Stars value={r.rating} /><b>{r.author_name}</b>{r.verified_purchase && <span className="flex items-center gap-1 font-semibold text-success"><BadgeCheck size={14} aria-hidden />Verified purchase</span>}<span className="text-ink-muted">{fullDate(r.created_at)}</span></div>
                <p className="mt-1 font-semibold">{r.title}</p><p className="text-ink-muted">{r.body}</p>
                {r.images.map((src) => <span key={src} className="relative mt-2 block h-20 w-20 overflow-hidden rounded-lg"><ProductImage src={src} alt={`Photo from ${r.author_name}`} category={category} sizes="80px" /></span>)}
              </li>
            ))}
          </ul>
          {list.length > shown.length && <Button variant="outline" size="sm" onClick={() => setAll(true)}>Show all {list.length} reviews</Button>}
        </div>
      </div>
    </section>
  );
}
