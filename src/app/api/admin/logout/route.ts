import { NextResponse } from "next/server";
import { adminGuard, endSession } from "@/lib/admin-auth";
export async function POST(req: Request) {
  const no = adminGuard(req);
  if (no) return no;
  endSession();
  return NextResponse.json({ ok: true });
}
