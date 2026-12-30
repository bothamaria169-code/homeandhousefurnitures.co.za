import { NextResponse } from "next/server";
import { adminGuard } from "@/lib/admin-auth";
import { deleteOwnProduct, getOwnProduct, saveOwnProduct } from "@/lib/db";
import { deletePhotos } from "@/lib/photos-store";
import { productSchema } from "@/lib/shop-types";

type Ctx = { params: { id: string } };
const gone = () => NextResponse.json({ error: "That product no longer exists." }, { status: 404 });

export async function PUT(req: Request, { params }: Ctx) {
  const no = adminGuard(req);
  if (no) return no;
  const parsed = productSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check the product." }, { status: 400 });
  const old = getOwnProduct(params.id);
  const product = saveOwnProduct(parsed.data, params.id);
  if (!old || !product) return gone();
  await deletePhotos(old.photos.filter((p) => !product.photos.includes(p)));
  return NextResponse.json({ product });
}
export async function DELETE(req: Request, { params }: Ctx) {
  const no = adminGuard(req);
  if (no) return no;
  const old = getOwnProduct(params.id);
  if (!old) return gone();
  deleteOwnProduct(old.id);
  await deletePhotos(old.photos);
  return NextResponse.json({ ok: true });
}
