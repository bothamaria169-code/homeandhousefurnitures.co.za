import { z } from "zod";
import { emailSchema } from "./checkout-schema";

export const QUOTE_FOR = ["Home", "Office", "Industrial or business"] as const;
export const QUOTE_DELIVERY = ["Deliver to me", "I'll collect", "Not sure yet"] as const;

/** Shared by the quote form (inline errors) and the API (enforcement). */
export const quoteSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  company: z.string().trim().max(120),
  email: emailSchema,
  phone: z.string().trim().max(30).refine((v) => v.replace(/\D/g, "").length >= 10, "Enter a 10-digit phone number"),
  kind: z.enum(QUOTE_FOR),
  items: z.array(z.object({
    what: z.string().trim().min(2, "Tell us what you need").max(200),
    qty: z.number({ error: "Enter how many" }).int("Use a whole number").min(1, "Enter how many").max(100_000, "That's too many for one line"),
  })).min(1).max(20),
  delivery: z.enum(QUOTE_DELIVERY),
  area: z.string().trim().max(120),
  notes: z.string().trim().max(3000),
  /** Hidden field: people leave it empty, bots fill it in. */
  website: z.string().max(200),
}).refine((v) => v.delivery !== "Deliver to me" || v.area.length >= 2, { path: ["area"], message: "Enter the town or suburb to deliver to" });
export type QuoteRequest = z.infer<typeof quoteSchema>;
