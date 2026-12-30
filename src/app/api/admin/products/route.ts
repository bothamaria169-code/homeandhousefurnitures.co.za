import { NextResponse } from "next/server";
import { adminGuard } from "@/lib/admin-auth";
import { saveOwnProduct } from "@/lib/db";
import { productSchema } from "@/lib/shop-types";

export async function POST(req: Request) {
  const no = adminGuard(req);
  if (no) return no;
  const parsed = productSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check the product." }, { status: 400 });
  return NextResponse.json({ product: saveOwnProduct(parsed.data, null) });
}
