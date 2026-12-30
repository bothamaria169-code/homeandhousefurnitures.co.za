import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { sendOrderConfirmation } from "@/lib/email";
import { hydrateOrders, ORDER_COLUMNS, type OrderRow } from "@/lib/orders";
import { getStripe } from "@/lib/stripe";
import { adminSupabase } from "@/lib/supabase/server";

/** Stripe -> store. The only place an order becomes "paid". Safe to receive twice. */
export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!stripe || !secret || !signature) return NextResponse.json({ error: "Webhook not configured." }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const s = event.data.object;
    const orderId = s.metadata?.order_id;
    if (s.payment_status !== "unpaid" && orderId) {
      const db = adminSupabase();
      if (!db) {
        console.warn(`Order ${s.metadata?.order_number} was paid, but Supabase is not configured so it was not saved.`);
        return NextResponse.json({ received: true });
      }
      const ship = s.collected_information?.shipping_details;
      const { data: firstTime, error } = await db.rpc("mark_order_paid", {
        p_order_id: orderId,
        p_payment_ref: typeof s.payment_intent === "string" ? s.payment_intent : s.id,
        p_email: s.customer_details?.email ?? null,
        // Only express orders have an address collected by Stripe.
        p_address: ship ? {
          name: ship.name, phone: s.customer_details?.phone ?? "", line1: ship.address.line1 ?? "", line2: ship.address.line2 ?? "",
          city: ship.address.city ?? "", state: ship.address.state ?? "", zip: ship.address.postal_code ?? "", country: "ZA",
        } : s.customer_details ? {
          // Express collection order: just who is coming. Ignored when the order already has details.
          name: s.customer_details.name ?? "", phone: s.customer_details.phone ?? "", line1: "", line2: "", city: "", state: "", zip: "", country: "ZA",
        } : null,
      });
      if (error) {
        console.error("mark_order_paid failed", error);
        return NextResponse.json({ error: "Could not save the order." }, { status: 500 }); // Stripe will retry
      }
      if (firstTime === true) {
        const { data } = await db.from("orders").select(ORDER_COLUMNS).eq("id", orderId).limit(1).returns<OrderRow[]>();
        const [order] = data ? await hydrateOrders(data) : [];
        // A failed email must not fail the webhook: the order is already paid and saved.
        if (order) await sendOrderConfirmation(order).catch((e: unknown) => console.error("Order email failed", e));
      }
    }
  }
  return NextResponse.json({ received: true });
}
