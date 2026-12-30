"use client";
import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { hasSupabase, supabaseAnonKey, supabaseUrl } from "../env";

let client: SupabaseClient | null = null;
/** Browser client, or null in demo mode. */
export function browserSupabase(): SupabaseClient | null {
  if (!hasSupabase) return null;
  client ??= createBrowserClient(supabaseUrl, supabaseAnonKey);
  return client;
}
