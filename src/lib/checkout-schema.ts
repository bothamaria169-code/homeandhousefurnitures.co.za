import { z } from "zod";
import { MAX_QTY } from "./site";
import { PROVINCES } from "./address";
import type { ShippingMethod } from "./types";

/** Shared by the checkout form (inline errors) and the API (enforcement). */
export const addressSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  phone: z.string().trim().refine((v) => v.replace(/\D/g, "").length >= 10, "Enter a 10-digit phone number for delivery"),
  line1: z.string().trim().min(4, "Enter your street address").max(120),
  line2: z.string().trim().max(120),
  city: z.string().trim().min(2, "Enter your city").max(80),
  state: z.string().refine((v) => PROVINCES.includes(v), "Choose a province"),
  zip: z.string().trim().regex(/^\d{4}$/, "Enter a 4-digit postal code"),
  country: z.literal("ZA"),
});
/** Collecting needs a name and number to call when the order is ready, not an address. */
export const contactSchema = addressSchema.pick({ name: true, phone: true });
export const addressSchemaFor = (m: ShippingMethod) => (m === "collection" ? contactSchema : addressSchema);
export const emailSchema = z.string().trim().email("Enter a valid email, like name@example.com").max(200);

export const checkoutSchema = z.object({
  items: z
    .array(z.object({
      variantId: z.string().min(1).max(64),
      qty: z.number().int().min(1).max(MAX_QTY),
      bundleId: z.string().max(64).optional(),
    }))
    .min(1).max(50),
  couponCode: z.string().max(40).nullable(),
  shippingMethod: z.enum(["standard", "express", "collection"]),
  /** What the shopper saw. If prices moved since, we stop and tell them. */
  expectedTotal: z.number().nonnegative(),
  /** Express checkout lets Stripe collect the email and address. */
  express: z.boolean(),
  email: emailSchema.nullable(),
  address: z.object({
    name: z.string(), phone: z.string(), line1: z.string(), line2: z.string(), city: z.string(), state: z.string(), zip: z.string(), country: z.literal("ZA"),
  }).nullable(),
}).superRefine((v, ctx) => {
  if (!v.express && !(v.email && v.address)) return void ctx.addIssue({ code: "custom", message: "Email and contact details are required." });
  const r = v.address ? addressSchemaFor(v.shippingMethod).safeParse(v.address) : null;
  if (r && !r.success) for (const i of r.error.issues) ctx.addIssue({ code: "custom", message: i.message, path: ["address", ...i.path] });
}).transform((v) => {
  if (!v.address) return v;
  // Trim, and never store a home address for someone who is collecting.
  const a = v.address;
  const t = (s: string) => (v.shippingMethod === "collection" ? "" : s.trim());
  return { ...v, address: { name: a.name.trim(), phone: a.phone.trim(), line1: t(a.line1), line2: t(a.line2), city: t(a.city), state: t(a.state), zip: t(a.zip), country: a.country } };
});
export type CheckoutBody = z.infer<typeof checkoutSchema>;
