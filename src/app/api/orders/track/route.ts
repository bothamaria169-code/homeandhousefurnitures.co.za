import { NextResponse } from "next/server";
import { z } from "zod";
import { hydrateOrders, ORDER_COLUMNS, type OrderRow } from "@/lib/orders";
import { adminSupabase } from "@/lib/supabase/server";

const schema = z.object({ orderNumber: z.string().trim().toUpperCase().max(20), email: z.string().trim().toLowerCase().max(200) });

/**
 * Guest order lookup. Needs both the order number and the matching email, and
 * gives the same answer whichever one is wrong.
 * TODO(production): rate-limit by IP.
 */
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  const db = adminSupabase();
  if (parsed.success && db) {
    const { data, error } = await db
      .from("orders").select(ORDER_COLUMNS).eq("order_number", parsed.data.orderNumber).limit(1).returns<OrderRow[]>();
    if (error) {
      console.error("POST /api/orders/track", error);
      return NextResponse.json({ error: "Tracking is unavailable right now. Please try again." }, { status: 500 });
    }
    const row = data[0];
    if (row && row.email?.toLowerCase() === parsed.data.email) {
      const [order] = await hydrateOrders([row]);
      // The email proves enough to see progress, not enough to see an address.
      return NextResponse.json({ order: order ? { ...order, shipping_address: null } : null });
    }
  }
  return NextResponse.json({ error: "We couldn't find an order with that number and email." }, { status: 404 });
}
