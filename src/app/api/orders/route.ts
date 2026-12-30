import { NextResponse } from "next/server";
import { hydrateOrders, ORDER_COLUMNS, type OrderRow } from "@/lib/orders";
import { userSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** The signed-in shopper's orders. Row level security limits rows to their own. */
export async function GET() {
  const db = userSupabase();
  if (!db) return NextResponse.json({ orders: [] });
  const { data: auth } = await db.auth.getUser();
  if (!auth.user) return NextResponse.json({ orders: [] });
  const { data, error } = await db
    .from("orders").select(ORDER_COLUMNS).neq("status", "pending")
    .order("created_at", { ascending: false }).limit(50).returns<OrderRow[]>();
  if (error) {
    console.error("GET /api/orders", error);
    return NextResponse.json({ error: "Could not load your orders." }, { status: 500 });
  }
  return NextResponse.json({ orders: await hydrateOrders(data) });
}
