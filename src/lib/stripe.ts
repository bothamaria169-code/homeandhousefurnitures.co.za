import "server-only";
import Stripe from "stripe";
import { hasSupabase } from "./env";

let client: Stripe | null = null;
/** Stripe client, or null when there is no key or no Supabase to save the paid order in. */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || !hasSupabase) return null;
  client ??= new Stripe(key);
  return client;
}
