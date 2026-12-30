import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { sessionSecret } from "./db";

const COOKIE = "hh_admin";
const HOURS = 12;
export const MIN_PASSWORD = 12;

const password = () => {
  const p = process.env.ADMIN_PASSWORD ?? "";
  return p.length >= MIN_PASSWORD ? p : null;
};
export const adminReady = () => password() !== null;

const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
export const checkPassword = (given: string) => { const p = password(); return p !== null && same(given, p); };

/** The password is part of the key, so changing it signs everyone out. */
const sign = (expires: string) => createHmac("sha256", `${sessionSecret()}:${password()}`).update(expires).digest("hex");

export function startSession(): void {
  const expires = String(Date.now() + HOURS * 3_600_000);
  cookies().set(COOKIE, `${expires}.${sign(expires)}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: HOURS * 3600 });
}
export const endSession = () => void cookies().delete(COOKIE);

export function isAdmin(): boolean {
  if (!adminReady()) return false;
  const [expires, mac] = (cookies().get(COOKIE)?.value ?? "").split(".");
  return Boolean(expires && mac && Number(expires) > Date.now() && same(mac, sign(expires)));
}
/** For pages. Every admin page calls this itself, because layouts do not run again on each visit. */
export function requireAdmin(): void {
  if (!isAdmin()) redirect("/admin/login");
}

/** Refuses requests sent by other websites. */
export function foreignOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try { return new URL(origin).host !== req.headers.get("host"); } catch { return true; }
}
/** For API routes: a response to send back, or null when the request may go ahead. */
export function adminGuard(req: Request): NextResponse | null {
  if (foreignOrigin(req)) return NextResponse.json({ error: "Request refused." }, { status: 403 });
  if (!isAdmin()) return NextResponse.json({ error: "You've been signed out. Sign in again to continue." }, { status: 401 });
  return null;
}
