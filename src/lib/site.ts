/** Brand and store-wide settings. Rename the store here. */
export const site = {
  name: "CasaBoom",
  tagline: "Big furniture. Tiny prices.",
  description:
    "Sofas, beds, tables, lighting and decor at 20-70% off. Flash sales every day and free shipping from R499.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  supportEmail: "support@example.com", // TODO(production): your real support inbox
  socials: [
    // TODO(production): point these at your real profiles
    { label: "Facebook", href: "https://www.facebook.com/" },
    { label: "Instagram", href: "https://www.instagram.com/" },
    { label: "TikTok", href: "https://www.tiktok.com/" },
    { label: "Pinterest", href: "https://www.pinterest.com/" },
  ],
} as const;

export const shippingRules = {
  freeThreshold: 499,
  standardFee: 99,
  expressFee: 249,
  standardDays: [5, 9],
  expressDays: [2, 3],
} as const;

export const BUNDLE_DISCOUNT_PCT = 10;
export const MAX_QTY = 10;
/** Shoppers earn 1 coin for every R10 they pay. */
export const RAND_PER_COIN = 10;
export const coinsFor = (total: number) => Math.floor(total / RAND_PER_COIN);
export const COINS_PER_COUPON = 500;
export const COINS_COUPON_CODE = "COINS100";
export const WELCOME_CODE = "WELCOME100";
export const TRENDING = ["velvet sofa", "wood desk", "floor lamp", "platform bed", "bookcase", "patio set"];
