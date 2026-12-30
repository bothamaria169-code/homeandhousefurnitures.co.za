import { NextResponse } from "next/server";
import { adminGuard } from "@/lib/admin-auth";
import { saveSettings } from "@/lib/db";
import { settingsSchema } from "@/lib/shop-types";

export async function PUT(req: Request) {
  const no = adminGuard(req);
  if (no) return no;
  const parsed = settingsSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check the settings." }, { status: 400 });
  saveSettings(parsed.data);
  return NextResponse.json({ ok: true });
}
