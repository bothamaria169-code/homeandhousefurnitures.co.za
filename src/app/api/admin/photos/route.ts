import { NextResponse } from "next/server";
import { adminGuard } from "@/lib/admin-auth";
import { savePhoto } from "@/lib/photos-store";

const MAX = 6 * 1024 * 1024;
/** Takes one photo as the raw request body. The browser has already shrunk it. */
export async function POST(req: Request) {
  const no = adminGuard(req);
  if (no) return no;
  if (Number(req.headers.get("content-length") ?? 0) > MAX) return NextResponse.json({ error: "That photo is too big." }, { status: 413 });
  const bytes = Buffer.from(await req.arrayBuffer());
  if (bytes.length > MAX) return NextResponse.json({ error: "That photo is too big." }, { status: 413 });
  const path = await savePhoto(bytes);
  return path ? NextResponse.json({ path }) : NextResponse.json({ error: "That file isn't a JPG, PNG or WebP photo." }, { status: 415 });
}
