"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PriceLine } from "@/lib/pricing";
import { MAX_QTY } from "@/lib/site";
import type { CategorySlug, Product, ShippingMethod, Variant } from "@/lib/types";
import { variantLabel } from "@/lib/variants";

/** A snapshot of the product, so the cart renders without a request. The API re-prices everything. */
export interface CartLine extends PriceLine {
  key: string;
  variantId: string;
  slug: string;
  name: string;
  label: string;
  image: string;
  category: CategorySlug;
  basePrice: number;
  stock: number;
}

/** auto = best coupon we can find, manual = the shopper's pick, none = they removed it. */
type CouponMode = { mode: "auto" } | { mode: "manual"; code: string } | { mode: "none" };

interface CartState {
  lines: CartLine[];
  coupon: CouponMode;
  shipping: ShippingMethod;
  /** Returns how many were actually added, after stock and per-order limits. */
  add: (product: Product, variant: Variant, qty?: number, bundle?: PriceLine["bundle"]) => number;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  restore: (line: CartLine) => void;
  refresh: (products: Product[]) => void;
  setCoupon: (c: CouponMode) => void;
  setShipping: (m: ShippingMethod) => void;
  clear: () => void;
}

const cap = (stock: number) => Math.min(stock, MAX_QTY);

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      coupon: { mode: "auto" },
      shipping: "standard",
      add: (product, variant, qty = 1, bundle) => {
        const key = bundle ? `${variant.id}:${bundle.id}` : variant.id;
        const lines = get().lines;
        // The same variant can sit on two lines (alone and in a bundle); limits cover both.
        const inCart = lines.filter((l) => l.variantId === variant.id).reduce((s, l) => s + l.qty, 0);
        const added = Math.max(0, Math.min(qty, cap(variant.stock) - inCart));
        if (added === 0) return 0;
        if (lines.some((l) => l.key === key)) {
          set({ lines: lines.map((l) => (l.key === key ? { ...l, qty: l.qty + added } : l)) });
        } else {
          const line: CartLine = {
            key, variantId: variant.id, productId: product.id, slug: product.slug, name: product.name,
            label: variantLabel(variant), image: product.images[0] ?? "",
            category: product.category_id.replace(/^cat_/, "") as CategorySlug,
            unitPrice: product.sale_price + variant.price_delta, basePrice: product.base_price + variant.price_delta,
            stock: variant.stock, qty: added, freeShipping: product.free_shipping, bundle,
          };
          set({ lines: [line, ...lines] });
        }
        return added;
      },
      setQty: (key, qty) =>
        set(({ lines }) => ({
          lines: lines.map((l) => {
            if (l.key !== key) return l;
            const others = lines.filter((o) => o.variantId === l.variantId && o.key !== key).reduce((s, o) => s + o.qty, 0);
            return { ...l, qty: Math.max(1, Math.min(qty, cap(l.stock) - others)) };
          }),
        })),
      remove: (key) => set(({ lines }) => ({ lines: lines.filter((l) => l.key !== key) })),
      restore: (line) => set(({ lines }) => (lines.some((l) => l.key === line.key) ? { lines } : { lines: [line, ...lines] })),
      refresh: (products) =>
        set(({ lines }) => ({
          lines: lines.flatMap((l) => {
            const p = products.find((x) => x.id === l.productId);
            const v = p?.variants.find((x) => x.id === l.variantId);
            if (!p || !v || v.stock === 0) return [];
            return [{
              ...l, unitPrice: p.sale_price + v.price_delta, basePrice: p.base_price + v.price_delta,
              stock: v.stock, qty: Math.min(l.qty, cap(v.stock)), freeShipping: p.free_shipping,
            }];
          }),
        })),
      setCoupon: (coupon) => set({ coupon }),
      setShipping: (shipping) => set({ shipping }),
      clear: () => set({ lines: [], coupon: { mode: "auto" }, shipping: "standard" }),
    }),
    { name: "homeandhouse-cart", version: 1, partialize: ({ lines, coupon, shipping }) => ({ lines, coupon, shipping }) },
  ),
);
