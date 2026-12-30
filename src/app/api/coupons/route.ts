import { NextResponse } from "next/server";
import { findCoupon, getPublicCoupons } from "@/lib/catalog";

export const dynamic = "force-dynamic";

/**
 * GET /api/coupons            -> public coupons
 * GET /api/coupons?code=XYZ   -> one coupon by code (typed in, or a reward)
 * TODO(production): issue single-use codes per user for wheel, check-in and
 * coin rewards instead of shared codes, and rate-limit lookups.
 */
export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("code");
  try {
    if (!code) return NextResponse.json({ coupons: await getPublicCoupons() });
    const coupon = await findCoupon(code.slice(0, 40));
    if (!coupon) return NextResponse.json({ error: "We don't recognise that code. Check the spelling." }, { status: 404 });
    if (new Date(coupon.expires_at) <= new Date()) return NextResponse.json({ error: "This coupon has expired." }, { status: 410 });
    return NextResponse.json({ coupons: [coupon] });
  } catch (err) {
    console.error("GET /api/coupons", err);
    return NextResponse.json({ error: "Could not load coupons." }, { status: 500 });
  }
}
