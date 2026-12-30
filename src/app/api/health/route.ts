import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
/** Used by Docker to tell whether the site is up. */
export const GET = () => NextResponse.json({ ok: true });
