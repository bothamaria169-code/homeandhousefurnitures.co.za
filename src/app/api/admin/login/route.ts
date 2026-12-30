import { NextResponse } from "next/server";
import { adminReady, checkPassword, foreignOrigin, startSession } from "@/lib/admin-auth";
import { clearHits, countHit, tooMany, visitorIp } from "@/lib/limit";

const WINDOW = 15 * 60_000;
export async function POST(req: Request) {
  if (foreignOrigin(req)) return NextResponse.json({ error: "Request refused." }, { status: 403 });
  if (!adminReady()) return NextResponse.json({ error: "The admin password isn't set on the server yet." }, { status: 503 });
  const key = `login:${visitorIp(req)}`;
  if (tooMany(key, 5, WINDOW)) return NextResponse.json({ error: "Too many wrong passwords. Wait 15 minutes and try again." }, { status: 429 });
  const body = (await req.json().catch(() => null)) as { password?: unknown } | null;
  if (typeof body?.password !== "string" || body.password.length > 500 || !checkPassword(body.password)) {
    countHit(key, WINDOW);
    return NextResponse.json({ error: "That password isn't right." }, { status: 401 });
  }
  clearHits(key);
  startSession();
  return NextResponse.json({ ok: true });
}
