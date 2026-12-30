import type { Coupon, CouponSource, CouponType } from "@/lib/types";

const row = (
  code: string, label: string, type: CouponType, value: number, min: number, days: number,
  source: CouponSource = "public", limit: number | null = null,
) => ({ code, label, type, value, min, days, source, limit });

const seeds = [
  row("WELCOME5", "$5 off your order", "fixed", 5, 39, 14),
  row("SAVE10", "$10 off your order", "fixed", 10, 99, 7),
  row("BOOM25", "$25 off big hauls", "fixed", 25, 249, 5),
  row("COZY8", "8% off everything", "percent", 8, 60, 3),
  row("SHIPFREE", "Free standard shipping", "shipping", 0, 0, 10),
  row("WEEKEND40", "$40 off $399+", "fixed", 40, 399, 2, "public", 500),
  // Rewards: never listed publicly, handed out by the wheel, check-in or coins.
  row("SPIN10", "$10 wheel prize", "fixed", 10, 50, 3, "wheel"),
  row("SPIN3", "$3 wheel prize", "fixed", 3, 10, 3, "wheel"),
  row("SPIN15", "15% wheel prize", "percent", 15, 80, 3, "wheel"),
  row("SPINSHIP", "Free shipping wheel prize", "shipping", 0, 0, 3, "wheel"),
  row("STREAK7", "7-day streak: $8 off", "fixed", 8, 40, 7, "checkin"),
  row("COINS5", "$5 coin reward", "fixed", 5, 20, 30, "coins"),
];

/** Expiry is relative to today in the demo; the seed script stores fixed dates. */
export function buildCoupons(now = Date.now()): Coupon[] {
  const midnight = Math.floor(now / 86_400_000) * 86_400_000;
  return seeds.map((s, i) => ({
    id: `c_${String(i + 1).padStart(2, "0")}`,
    code: s.code,
    label: s.label,
    type: s.type,
    value: s.value,
    min_spend: s.min,
    expires_at: new Date(midnight + (s.days + 1) * 86_400_000 - 1000).toISOString(),
    usage_limit: s.limit,
    source: s.source,
  }));
}
