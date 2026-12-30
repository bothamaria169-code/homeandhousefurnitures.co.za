import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;
/** Stripe client, or null when no key is set (checkout then runs as a demo). */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  client ??= new Stripe(key);
  return client;
}
