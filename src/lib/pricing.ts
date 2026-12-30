import type { DeliveryRules } from "./shop-types";
import { BUNDLE_DISCOUNT_PCT } from "./site";
import type { Coupon, ShippingMethod } from "./types";
import { money } from "./utils";

/**
 * The single source of truth for cart maths. The browser uses it to preview
 * totals; the checkout API re-runs it with prices from the catalogue, so a
 * tampered cart cannot change what is charged.
 *
 * Works in integer cents internally to avoid floating point drift.
 */
export interface PriceLine {
  productId: string;
  unitPrice: number;
  qty: number;
  freeShipping: boolean;
  /** Set when the line was added through "Frequently bought together". */
  bundle?: { id: string; productIds: string[] } | undefined;
}

export interface Quote {
  itemCount: number;
  subtotal: number;
  bundleDiscount: number;
  couponDiscount: number;
  /** bundleDiscount + couponDiscount */
  discount: number;
  shipping: number;
  total: number;
  /** True when standard delivery costs nothing for this cart. */
  freeStandard: boolean;
  /** Amount still needed for free shipping; 0 once unlocked or when it is not offered. */
  toFreeShipping: number;
}

const cents = (n: number) => Math.round(n * 100);
const dollars = (c: number) => c / 100;

/** Why a coupon cannot be used right now, or null if it can. */
export function couponProblem(coupon: Coupon, merchandise: number, now = new Date()): string | null {
  if (new Date(coupon.expires_at) <= now) return "This coupon has expired.";
  if (cents(merchandise) < cents(coupon.min_spend)) {
    return `Add ${money(coupon.min_spend - merchandise)} more to use this coupon.`;
  }
  return null;
}

function bundleDiscountCents(lines: PriceLine[]): number {
  const seen = new Map<string, string[]>();
  for (const l of lines) if (l.bundle) seen.set(l.bundle.id, l.bundle.productIds);

  let total = 0;
  for (const [id, productIds] of Array.from(seen)) {
    const members = productIds.map((pid) => lines.find((l) => l.bundle?.id === id && l.productId === pid));
    // Every piece must still be in the cart; discount covers complete sets only.
    if (members.length < 2 || members.some((m) => !m)) continue;
    const sets = Math.min(...members.map((m) => m?.qty ?? 0));
    const setPrice = members.reduce((sum, m) => sum + cents(m?.unitPrice ?? 0), 0);
    total += Math.round((setPrice * sets * BUNDLE_DISCOUNT_PCT) / 100);
  }
  return total;
}

export function quote(lines: PriceLine[], coupon: Coupon | null, method: ShippingMethod, rules: DeliveryRules, now = new Date()): Quote {
  const subtotal = lines.reduce((s, l) => s + cents(l.unitPrice) * l.qty, 0);
  const bundle = bundleDiscountCents(lines);
  const merchandise = subtotal - bundle;
  const active = coupon && !couponProblem(coupon, dollars(merchandise), now) ? coupon : null;

  let couponCut = 0;
  if (active?.type === "fixed") couponCut = cents(active.value);
  if (active?.type === "percent") couponCut = Math.round((merchandise * active.value) / 100);
  couponCut = Math.min(couponCut, merchandise);

  const threshold = rules.freeThreshold === null ? Infinity : cents(rules.freeThreshold);
  const allFree = lines.length > 0 && lines.every((l) => l.freeShipping);
  const freeStandard = subtotal >= threshold || allFree || active?.type === "shipping";
  let shipping = 0;
  if (lines.length > 0 && method !== "collection") {
    if (method === "express" && rules.expressFee !== null) shipping = cents(rules.expressFee);
    else shipping = freeStandard ? 0 : cents(rules.standardFee);
  }

  return {
    itemCount: lines.reduce((s, l) => s + l.qty, 0),
    subtotal: dollars(subtotal),
    bundleDiscount: dollars(bundle),
    couponDiscount: dollars(couponCut),
    discount: dollars(bundle + couponCut),
    shipping: dollars(shipping),
    total: dollars(merchandise - couponCut + shipping),
    freeStandard,
    toFreeShipping: freeStandard || threshold === Infinity ? 0 : dollars(threshold - subtotal),
  };
}

/** The eligible coupon that saves the most, or null. */
export function bestCoupon(lines: PriceLine[], coupons: Coupon[], method: ShippingMethod, rules: DeliveryRules, now = new Date()): Coupon | null {
  const baseline = quote(lines, null, method, rules, now).total;
  let best: Coupon | null = null;
  let bestTotal = baseline;
  for (const c of coupons) {
    const t = quote(lines, c, method, rules, now).total;
    if (t < bestTotal) {
      best = c;
      bestTotal = t;
    }
  }
  return best;
}
