import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { CheckoutError, newOrderNumber, priceOrder } from "@/lib/checkout";
import { checkoutSchema } from "@/lib/checkout-schema";
import { getShop } from "@/lib/shop";
import { site } from "@/lib/site";
import { getStripe } from "@/lib/stripe";
import { adminSupabase, userSupabase } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";

const cents = (n: number) => Math.round(n * 100);

/**
 * Creates an order.
 *  - No Stripe key: returns a demo order. Nothing is charged or stored server-side.
 *  - Stripe key: saves a pending order (when Supabase is set up) and returns a
 *    Stripe Checkout URL. Only the webhook marks an order as paid.
 */
export async function POST(req: Request) {
  const parsed = checkoutSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check your details." }, { status: 400 });
  }
  const body = parsed.data;

  const shop = getShop();
  if (shop.checkout === "closed") return NextResponse.json({ error: "Online payment isn't open yet. Please send us your cart as a quote request." }, { status: 503 });

  try {
    const { orderItems, totals, coupon } = await priceOrder(body.items, body.couponCode, body.shippingMethod);
    if (cents(totals.total) !== cents(body.expectedTotal)) {
      return NextResponse.json(
        { error: "Prices changed since you added these items. We've updated your cart, so please check the new total.", code: "PRICE_CHANGED" },
        { status: 409 },
      );
    }

    const order: Order = {
      id: crypto.randomUUID(),
      order_number: newOrderNumber(),
      status: "paid",
      email: body.email ?? "",
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping: totals.shipping,
      total: totals.total,
      coupon_code: coupon?.code ?? null,
      shipping_method: body.shippingMethod,
      shipping_address: body.address,
      created_at: new Date().toISOString(),
      items: orderItems.map((it) => ({ ...it, id: crypto.randomUUID() })),
      demo: true,
    };

    const stripe = getStripe();
    if (!stripe) return NextResponse.json({ order });
    if (body.shippingMethod === "collection" && !shop.collection) throw new CheckoutError("Collection isn't available yet. Please choose delivery.");

    order.status = "pending";
    order.demo = false;

    const db = adminSupabase();
    if (db) {
      const { data: auth } = (await userSupabase()?.auth.getUser()) ?? { data: { user: null } };
      const { error } = await db.rpc("create_order", {
        p_order: {
          id: order.id, order_number: order.order_number, user_id: auth.user?.id ?? null, email: order.email || null,
          subtotal: order.subtotal, discount: order.discount, shipping: order.shipping, total: order.total,
          coupon_code: order.coupon_code, shipping_method: order.shipping_method, shipping_address: order.shipping_address,
        },
        p_items: order.items.map((i) => ({ variant_id: i.variant_id, qty: i.qty, unit_price: i.unit_price })),
      });
      if (error) throw new Error(`create_order failed: ${error.message}`);
    }

    // One single-use Stripe coupon carries the bundle and promo discounts.
    const discounts: Stripe.Checkout.SessionCreateParams.Discount[] = [];
    if (totals.discount > 0) {
      const c = await stripe.coupons.create({
        amount_off: cents(totals.discount), currency: "zar", duration: "once", max_redemptions: 1,
        name: coupon ? `Savings (${coupon.code})` : "Bundle savings",
      });
      discounts.push({ coupon: c.id });
    }
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = order.items.map((i) => ({
      quantity: i.qty,
      price_data: {
        currency: "zar", unit_amount: cents(i.unit_price),
        product_data: { name: i.name, description: i.variant_label, images: i.image ? [`${i.image}?w=400`] : [] },
      },
    }));
    if (totals.shipping > 0) {
      lineItems.push({ quantity: 1, price_data: { currency: "zar", unit_amount: cents(totals.shipping), product_data: { name: body.shippingMethod === "express" ? "Express delivery" : "Standard delivery" } } });
    }
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      // Cards, Apple Pay, Google Pay etc. are switched on in the Stripe dashboard.
      line_items: lineItems,
      ...(discounts.length ? { discounts } : {}),
      ...(body.email ? { customer_email: body.email } : {}),
      ...(body.address ? {} : {
        ...(body.shippingMethod === "collection" ? {} : { shipping_address_collection: { allowed_countries: ["ZA" as const] } }),
        phone_number_collection: { enabled: true },
      }),
      client_reference_id: order.id,
      metadata: { order_id: order.id, order_number: order.order_number },
      success_url: `${site.url}/checkout/success?order=${order.order_number}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${site.url}/checkout?cancelled=${order.order_number}`,
    });
    return NextResponse.json({ order, url: session.url });
  } catch (err) {
    if (err instanceof CheckoutError) return NextResponse.json({ error: err.message }, { status: 422 });
    console.error("POST /api/checkout", err);
    return NextResponse.json({ error: "We couldn't start checkout. You haven't been charged, so please try again." }, { status: 500 });
  }
}
