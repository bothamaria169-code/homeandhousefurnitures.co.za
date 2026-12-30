import { z } from "zod";
import { MAX_QTY } from "./site";
import { US_STATES } from "./address";

/** Shared by the checkout form (inline errors) and the API (enforcement). */
export const addressSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  phone: z.string().trim().refine((v) => v.replace(/\D/g, "").length >= 10, "Enter a 10-digit phone number for delivery"),
  line1: z.string().trim().min(4, "Enter your street address").max(120),
  line2: z.string().trim().max(120),
  city: z.string().trim().min(2, "Enter your city").max(80),
  state: z.string().refine((v) => US_STATES.includes(v), "Choose a state"),
  zip: z.string().trim().regex(/^\d{5}(-\d{4})?$/, "Enter a 5-digit ZIP code"),
  country: z.literal("US"),
});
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
  shippingMethod: z.enum(["standard", "express"]),
  /** What the shopper saw. If prices moved since, we stop and tell them. */
  expectedTotal: z.number().nonnegative(),
  /** Express checkout lets Stripe collect the email and address. */
  express: z.boolean(),
  email: emailSchema.nullable(),
  address: addressSchema.nullable(),
}).refine((v) => v.express || (v.email && v.address), { message: "Email and address are required." });
export type CheckoutBody = z.infer<typeof checkoutSchema>;
