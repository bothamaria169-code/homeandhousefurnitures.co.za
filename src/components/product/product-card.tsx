"use client";
import { ShoppingCart, Truck } from "lucide-react";
import Link from "next/link";
import { memo } from "react";
import { categorySlug } from "@/data/categories";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Countdown, Price, Rating, StockBar } from "./bits";
import { ProductImage } from "./product-image";
import { useAddToCart } from "./use-add-to-cart";
import { WishlistButton } from "./wishlist-button";

type Badge = { text: string; className: string };
/** One badge per card, most useful first. Every badge is earned from product data. */
function badgeFor(p: Product): Badge | null {
  if (p.is_best_seller && p.sold_count >= 15000) return { text: "HOT", className: "bg-danger-dark text-white animate-hot" };
  if (Date.now() - new Date(p.created_at).getTime() < 30 * 86_400_000) return { text: "NEW", className: "bg-success text-white" };
  if (p.rating >= 4.7) return { text: "TOP RATED", className: "bg-ink text-white" };
  if (p.discount_pct >= 55) return { text: "BEST VALUE", className: "bg-accent text-ink" };
  return null;
}

export const ProductCard = memo(function ProductCard({ product: p, flash, priority }: { product: Product; flash?: boolean; priority?: boolean }) {
  const addToCart = useAddToCart();
  const badge = badgeFor(p);
  const soldOut = p.stock === 0;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl bg-white transition-shadow hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden">
        <ProductImage src={p.images[0] ?? ""} alt="" category={categorySlug(p.category_id)} priority={priority ?? false}
          sizes="(min-width:1280px) 220px, (min-width:768px) 25vw, 50vw" className="transition duration-500 group-hover:scale-105" />
        {p.discount_pct > 0 && <span className="absolute left-0 top-0 rounded-br-xl bg-danger-dark px-2 py-1 text-xs font-extrabold text-white">{p.discount_pct}% OFF</span>}
        {badge && <span className={cn("absolute bottom-2 left-2 rounded px-1.5 py-0.5 text-2xs font-extrabold", badge.className)}>{badge.text}</span>}
        {soldOut && <span className="absolute inset-0 grid place-items-center bg-white/70 font-bold">Sold out</span>}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-2">
        <h3 className="line-clamp-2 min-h-[2.25rem] font-sans text-[13px] font-medium leading-[1.125rem]">
          {/* The ::after makes the whole card clickable; buttons sit above it. */}
          <Link href={`/product/${p.slug}`} className="after:absolute after:inset-0 after:content-['']">{p.name}</Link>
        </h3>
        {(p.rating > 0 || p.sold_count > 0) && <Rating value={p.rating} sold={p.sold_count} />}
        <div className="mt-auto flex items-end justify-between gap-1">
          <Price sale={p.sale_price} base={p.base_price} className="min-w-0 pb-1" />
          <button type="button" disabled={soldOut} onClick={() => addToCart(p)} aria-label={`Quick add ${p.name} to cart`}
            className="relative z-10 grid h-11 w-11 shrink-0 place-items-center disabled:opacity-40">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-ink transition hover:scale-110"><ShoppingCart size={17} aria-hidden /></span>
          </button>
        </div>
        {flash && p.flash_ends_at ? (
          <>
            <StockBar stock={p.stock} />
            <p className="flex items-center justify-between text-2xs text-ink-muted">Ends in <Countdown endsAt={p.flash_ends_at} boxed /></p>
          </>
        ) : (
          <p className="flex h-4 items-center gap-1 truncate text-2xs font-semibold">
            {p.stock > 0 && p.stock <= 12 ? <span className="text-danger-dark">Only {p.stock} left</span>
              : p.free_shipping ? <span className="flex items-center gap-1 text-success"><Truck size={12} aria-hidden />Free shipping</span> : null}
          </p>
        )}
      </div>
      <WishlistButton id={p.id} name={p.name} className="absolute right-0 top-0 z-10" />
    </article>
  );
});
