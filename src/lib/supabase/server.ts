import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { hasSupabase, supabaseAnonKey, supabaseUrl } from "../env";

/** Acts as the signed-in shopper; row level security applies. */
export function userSupabase(): SupabaseClient | null {
  if (!hasSupabase) return null;
  const store = cookies();
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Server Components cannot set cookies; middleware refreshes the session instead.
        }
      },
    },
  });
}

/** Anonymous client for public catalogue reads. Uses no cookies, so pages stay cacheable. */
export function publicSupabase(): SupabaseClient | null {
  return hasSupabase ? createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } }) : null;
}

/** Bypasses row level security. Server only: orders, coupons and webhooks. */
export function adminSupabase(): SupabaseClient | null {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return hasSupabase && key ? createClient(supabaseUrl, key, { auth: { persistSession: false } }) : null;
}
