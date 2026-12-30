import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";

/** Lets the confirmation page check that Stripe really took the payment. */
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("session_id") ?? "";
  const stripe = getStripe();
  if (!stripe || !/^cs_[A-Za-z0-9_]+$/.test(id)) return NextResponse.json({ error: "Unknown payment session." }, { status: 400 });
  try {
    const s = await stripe.checkout.sessions.retrieve(id);
    return NextResponse.json({
      paid: s.payment_status !== "unpaid",
      orderNumber: s.metadata?.order_number ?? null,
      email: s.customer_details?.email ?? null,
    });
  } catch (err) {
    console.error("GET /api/checkout/confirm", err);
    return NextResponse.json({ error: "Could not confirm the payment." }, { status: 502 });
  }
}
