import "server-only";
import Stripe from "stripe";
import { isPreview } from "./env";

let client: Stripe | null = null;
/** Stripe client, or null when there is no key or only sample products are loaded (checkout is then a demo). */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || isPreview) return null;
  client ??= new Stripe(key);
  return client;
}
