import { z } from "zod";
import { emailSchema } from "./checkout-schema";
import type { Category } from "./types";

/** Delivery charges and times. `null` means "not offered". */
export interface DeliveryRules {
  freeThreshold: number | null;
  standardFee: number;
  expressFee: number | null;
  standardDays: readonly [number, number];
  expressDays: readonly [number, number];
}

const rand = z.number({ error: "Enter an amount in rand" }).min(0, "Enter an amount in rand").max(1_000_000, "That amount is too high").multipleOf(0.01, "Use rands and cents only");
const day = z.number({ error: "Enter a number of days" }).int("Use whole days").min(0, "Enter a number of days").max(365, "That's more than a year");
const phone = z.string().trim().max(30).refine((v) => v.replace(/\D/g, "").length >= 10, "Enter a 10-digit phone number");

/** Everything the owner can change under Admin > Settings. */
export const settingsSchema = z.object({
  phone,
  whatsapp: z.union([z.literal(""), phone]),
  email: emailSchema,
  /** Where quote requests and messages are emailed. */
  notifyEmail: emailSchema,
  collectionAddress: z.string().trim().max(300),
  collectionHours: z.string().trim().max(200),
  deliveryAreas: z.string().trim().min(3, "Say which areas you deliver to").max(500),
  standardFee: rand,
  freeThreshold: rand.nullable(),
  expressFee: rand.nullable(),
  standardDays: z.tuple([day, day]).refine(([a, b]) => a <= b, "The first number must be the smaller one"),
  expressDays: z.tuple([day, day]).refine(([a, b]) => a <= b, "The first number must be the smaller one"),
  returnsPolicy: z.string().trim().min(20, "Write your returns policy, at least a sentence or two").max(8000),
});
export type Settings = z.infer<typeof settingsSchema>;

/** What shoppers' browsers are told about the shop. */
export interface ShopInfo {
  /** False while the sample products are showing. */
  live: boolean;
  /** demo: pretend orders. open: real payments. closed: real products, but no payment method yet. */
  checkout: "demo" | "open" | "closed";
  /** Coupons, coins, the wheel and referrals. Off for the owner's own products. */
  rewards: boolean;
  phone: string;
  whatsapp: string;
  email: string;
  collection: string;
  deliveryAreas: string;
  returnsPolicy: string;
  rules: DeliveryRules;
}

export interface BrowserShop extends ShopInfo {
  /** Only the categories that have something in them. */
  categories: Category[];
}

const optional = (max: number) => z.string().trim().max(max);
export const CATEGORY_SLUGS = ["sofas", "beds", "chairs", "tables", "storage", "lighting", "decor", "outdoor", "kids", "office", "industrial"] as const;
export const PHOTO_PATH = /^\/photos\/[a-f0-9]{32}\.(jpg|png|webp)$/;

/** One product as the owner enters it under Admin > Products. */
export const productSchema = z.object({
  name: z.string().trim().min(3, "Enter a product name").max(120),
  category: z.enum(CATEGORY_SLUGS),
  description: z.string().trim().min(10, "Describe the product in a sentence or two").max(3000),
  price: rand.refine((v) => v > 0, "Enter a price"),
  /** Old price, shown crossed out. */
  was: rand.nullable(),
  photos: z.array(z.string().regex(PHOTO_PATH)).max(8, "Up to 8 photos"),
  options: z.array(z.object({
    id: z.string().max(60).nullable(),
    color: optional(40),
    size: optional(40),
    extra: rand,
    stock: z.number({ error: "Enter how many you have" }).int("Use a whole number").min(0, "Enter how many you have").max(100_000),
  })).min(1).max(60),
  dimensions: optional(300),
  /** One "Name: value" per line. */
  specs: optional(2000),
  care: optional(1000),
  freeDelivery: z.boolean(),
  visible: z.boolean(),
}).superRefine((p, ctx) => {
  const issue = (path: (string | number)[], message: string) => ctx.addIssue({ code: "custom", path, message });
  if (p.was !== null && p.was <= p.price) issue(["was"], "The old price must be higher than the price");
  if (p.visible && !p.photos.length) issue(["photos"], "Add at least one photo before showing this in the store");
  const seen = new Set<string>();
  p.options.forEach((o, i) => {
    for (const k of ["color", "size"] as const) if (!o[k] && p.options.some((x) => x[k])) issue(["options", i, k], `Every option needs a ${k === "color" ? "colour" : "size"}`);
    const key = `${o.color}|${o.size}`.toLowerCase();
    if (seen.has(key)) issue(["options", i, p.options.some((x) => x.color) ? "color" : "size"], "This option is listed twice");
    seen.add(key);
  });
});
export type ProductInput = z.infer<typeof productSchema>;
export interface OwnProduct extends ProductInput { id: string; slug: string; createdAt: string }

export type InboxKind = "quote" | "message";
export interface InboxItem { id: string; kind: InboxKind; name: string; email: string; phone: string; body: string; done: boolean; createdAt: string }
