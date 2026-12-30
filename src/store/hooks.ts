"use client";
import { useEffect, useMemo, useState } from "react";
import { bestCoupon, couponProblem, quote, type Quote } from "@/lib/pricing";
import type { Coupon } from "@/lib/types";
import { useShop } from "@/components/shop-context";
import { useCart, type CartLine } from "./cart";
import { usableCoupons, useUser } from "./user";

/** False during SSR and the first client render, so persisted data never mismatches the HTML. */
export function useHydrated(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
}

export interface CartView {
  ready: boolean;
  lines: CartLine[];
  coupon: Coupon | null;
  /** True when the coupon was picked for the shopper. */
  autoApplied: boolean;
  /** Set when a hand-picked coupon does not qualify yet. */
  couponNote: string | null;
  totals: Quote;
}

export function useCartView(): CartView {
  const ready = useHydrated();
  const { lines, coupon: choice, shipping } = useCart();
  const { rules, rewards } = useShop();
  const coupons = useUser((s) => s.coupons);
  const usedCodes = useUser((s) => s.usedCodes);

  return useMemo(() => {
    const list = ready ? lines : [];
    const usable = rewards ? usableCoupons({ coupons, usedCodes }) : [];
    const plain = quote(list, null, shipping, rules);
    let coupon: Coupon | null = null;
    let couponNote: string | null = null;
    if (choice.mode === "auto") coupon = bestCoupon(list, usable, shipping, rules);
    if (choice.mode === "manual") {
      const picked = usable.find((c) => c.code === choice.code) ?? null;
      couponNote = !picked ? null
        : picked.type === "shipping" && shipping === "collection" ? "Collection is already free, so keep this for a delivery."
        : couponProblem(picked, plain.subtotal - plain.bundleDiscount);
      coupon = couponNote ? null : picked;
    }
    return { ready, lines: list, coupon, autoApplied: choice.mode === "auto" && coupon !== null, couponNote, totals: quote(list, coupon, shipping, rules) };
  }, [ready, lines, choice, shipping, coupons, usedCodes, rules, rewards]);
}
