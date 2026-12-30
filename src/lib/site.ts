import type { DeliveryRules } from "./shop-types";

/** Brand and store-wide settings. Rename the store here. */
export const site = {
  name: "Home and House Furnitures",
  tagline: "Big furniture. Tiny prices.",
  description:
    "Furniture for homes, offices and industrial sites. Shop online or get a free quote, then choose delivery or collection.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  supportEmail: "support@example.com", // Preview only. The real one is set under Admin > Settings.
  /** Your real profiles, e.g. { label: "Facebook", href: "https://www.facebook.com/yourpage" }. */
  socials: [] as { label: string; href: string }[],
};


/** Used only by the preview. The real charges are set under Admin > Settings. */
export const shippingRules: DeliveryRules = {
  freeThreshold: 499,
  standardFee: 99,
  expressFee: 249,
  standardDays: [5, 9],
  expressDays: [2, 3],
};

export const BUNDLE_DISCOUNT_PCT = 10;
export const MAX_QTY = 10;
/** Shoppers earn 1 coin for every R10 they pay. */
export const RAND_PER_COIN = 10;
export const coinsFor = (total: number) => Math.floor(total / RAND_PER_COIN);
export const COINS_PER_COUPON = 500;
export const COINS_COUPON_CODE = "COINS100";
export const WELCOME_CODE = "WELCOME100";
export const TRENDING = ["velvet sofa", "wood desk", "floor lamp", "platform bed", "bookcase", "patio set"];
