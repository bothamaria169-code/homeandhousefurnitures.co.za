import { NextResponse } from "next/server";
import { userSupabase } from "@/lib/supabase/server";

/** Finishes social and magic-link sign-in. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const db = userSupabase();
  if (code && db) {
    const { error } = await db.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/account", url.origin));
  }
  return NextResponse.redirect(new URL("/login?error=1", url.origin));
}
