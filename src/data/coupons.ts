import type { Coupon, CouponSource, CouponType } from "@/lib/types";

const row = (
  code: string, label: string, type: CouponType, value: number, min: number, days: number,
  source: CouponSource = "public", limit: number | null = null,
) => ({ code, label, type, value, min, days, source, limit });

const seeds = [
  row("WELCOME100", "R100 off your order", "fixed", 100, 700, 14),
  row("SAVE200", "R200 off your order", "fixed", 200, 1800, 7),
  row("BOOM500", "R500 off big hauls", "fixed", 500, 4500, 5),
  row("COZY8", "8% off everything", "percent", 8, 1000, 3),
  row("SHIPFREE", "Free standard shipping", "shipping", 0, 0, 10),
  row("WEEKEND750", "R750 off R7,000+", "fixed", 750, 7000, 2, "public", 500),
  // Rewards: never listed publicly, handed out by the wheel, check-in or coins.
  row("SPIN200", "R200 wheel prize", "fixed", 200, 900, 3, "wheel"),
  row("SPIN50", "R50 wheel prize", "fixed", 50, 200, 3, "wheel"),
  row("SPIN15", "15% wheel prize", "percent", 15, 1500, 3, "wheel"),
  row("SPINSHIP", "Free shipping wheel prize", "shipping", 0, 0, 3, "wheel"),
  row("STREAK7", "7-day streak: R150 off", "fixed", 150, 700, 7, "checkin"),
  row("COINS100", "R100 coin reward", "fixed", 100, 350, 30, "coins"),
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
