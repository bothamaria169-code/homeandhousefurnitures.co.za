import { NextResponse } from "next/server";
import { getProductsByIds, queryProducts } from "@/lib/catalog";
import { parseQuery } from "@/lib/query";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  try {
    const ids = sp.get("ids");
    if (ids) {
      const items = await getProductsByIds(ids.split(",").slice(0, 48));
      return NextResponse.json({ items, total: items.length, nextPage: null });
    }
    return NextResponse.json(await queryProducts(parseQuery(sp)));
  } catch (err) {
    console.error("GET /api/products", err);
    return NextResponse.json({ error: "Could not load products." }, { status: 500 });
  }
}
