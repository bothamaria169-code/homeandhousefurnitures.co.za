import "server-only";
import { cache } from "react";
import { getSettings, listOwnProducts } from "./db";
import { hasSupabase } from "./env";
import { shippingRules, site } from "./site";
import type { OwnProduct, ShopInfo } from "./shop-types";
import { getStripe } from "./stripe";
import type { Product } from "./types";
import { pct } from "./utils";

/**
 * The owner's products, or null while the shop is still a preview. It opens
 * once the settings are saved and at least one product is switched on.
 */
export const getLiveProducts = cache((): Product[] | null => {
  if (!getSettings()) return null;
  const own = listOwnProducts().filter((p) => p.visible);
  return own.length ? own.map(toProduct) : null;
});

export function toProduct(p: OwnProduct): Product {
  return {
    id: p.id, name: p.name, slug: p.slug, description: p.description, category_id: `cat_${p.category}`, images: p.photos,
    base_price: p.was ?? p.price, sale_price: p.price, discount_pct: p.was ? pct(p.was, p.price) : 0,
    stock: p.options.reduce((s, o) => s + o.stock, 0),
    sold_count: 0, rating: 0, review_count: 0, is_flash_sale: false, flash_ends_at: null, is_best_seller: false,
    free_shipping: p.freeDelivery, dimensions: p.dimensions, care: p.care, created_at: p.createdAt,
    specs: Object.fromEntries(p.specs.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
      const at = l.indexOf(":");
      return at > 0 ? [l.slice(0, at).trim(), l.slice(at + 1).trim()] : [l, "Yes"];
    })),
    variants: p.options.map((o, i) => ({
      id: o.id ?? `${p.id}_${i}`, product_id: p.id, color: o.color || null, size: o.size || null, material: null,
      price_delta: o.extra, stock: o.stock, sku: `${p.id.slice(-6).toUpperCase()}-${i + 1}`,
    })),
  };
}

export const getShop = cache((): ShopInfo => {
  const s = getSettings();
  const live = hasSupabase || getLiveProducts() !== null;
  return {
    live,
    checkout: getStripe() ? "open" : live ? "closed" : "demo",
    rewards: hasSupabase || !live,
    phone: s?.phone ?? "", whatsapp: s?.whatsapp ?? "", email: s?.email ?? site.supportEmail,
    collection: s?.collectionAddress ? [s.collectionAddress, s.collectionHours].filter(Boolean).join(", ") : "",
    deliveryAreas: s?.deliveryAreas ?? "", returnsPolicy: s?.returnsPolicy ?? "",
    rules: s ? { freeThreshold: s.freeThreshold, standardFee: s.standardFee, expressFee: s.expressFee, standardDays: s.standardDays, expressDays: s.expressDays } : shippingRules,
  };
});
