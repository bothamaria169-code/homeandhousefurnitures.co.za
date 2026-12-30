import "server-only";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { categorySlug } from "@/data/categories";
import { buildCoupons } from "@/data/coupons";
import { buildProducts } from "@/data/products";
import { hasSupabase } from "./env";
import { getLiveProducts, getShop } from "./shop";
import { adminSupabase, publicSupabase } from "./supabase/server";
import type { CategorySlug, Coupon, Product, ProductPage, ProductQuery, Review } from "./types";

/**
 * Catalogue access. Reads Supabase when configured, then the products added in
 * the admin, and the samples only while there are none. Pages never care which.
 *
 * Filtering runs in memory over a 60-second cached copy, which is fast and
 * simple for a few hundred products.
 * TODO(production): beyond ~1,000 products, push filters down into SQL.
 */
const fetchProducts = unstable_cache(
  async (): Promise<Product[]> => {
    const db = publicSupabase();
    if (!db) return [];
    const { data, error } = await db.from("products").select("*, variants(*)").order("id").returns<Product[]>();
    if (error) throw new Error(`Could not load products: ${error.message}`);
    return data;
  },
  ["products"],
  { revalidate: 60, tags: ["products"] },
);

/** Once a flash sale ends, the sale price ends with it. The timer is a real deadline. */
function settleFlash(p: Product, now: number): Product {
  if (!p.is_flash_sale || !p.flash_ends_at || new Date(p.flash_ends_at).getTime() > now) return p;
  return { ...p, is_flash_sale: false, flash_ends_at: null, sale_price: p.base_price, discount_pct: 0 };
}

export const getAllProducts = cache(async (): Promise<Product[]> => {
  const now = Date.now();
  if (!hasSupabase) return getLiveProducts() ?? buildProducts(now);
  return (await fetchProducts()).map((p) => settleFlash(p, now));
});

const popularity = (p: Product) => (1 + p.sold_count) * (0.6 + p.discount_pct / 100) * (p.stock > 0 ? 1 : 0);

export async function queryProducts(q: ProductQuery): Promise<ProductPage> {
  const words = (q.q ?? "").toLowerCase().split(/\s+/).filter(Boolean).map((w) => w.replace(/s$/, ""));
  const items = (await getAllProducts()).filter((p) => {
    if (q.category && categorySlug(p.category_id) !== q.category) return false;
    if (q.min !== undefined && p.sale_price < q.min) return false;
    if (q.max !== undefined && p.sale_price > q.max) return false;
    if (q.rating !== undefined && p.rating < q.rating) return false;
    if (q.freeShipping && !p.free_shipping) return false;
    if (q.flash && !p.is_flash_sale) return false;
    if (q.bestSeller && !p.is_best_seller) return false;
    if (words.length) {
      const colors = p.variants.map((v) => `${v.color ?? ""} ${v.material ?? ""}`).join(" ");
      const text = `${p.name} ${p.description} ${categorySlug(p.category_id)} ${colors}`.toLowerCase();
      if (!words.every((w) => text.includes(w))) return false;
    }
    return true;
  });

  const by: Record<NonNullable<ProductQuery["sort"]>, (a: Product, b: Product) => number> = {
    best: (a, b) => popularity(b) - popularity(a),
    "price-asc": (a, b) => a.sale_price - b.sale_price,
    "price-desc": (a, b) => b.sale_price - a.sale_price,
    sold: (a, b) => b.sold_count - a.sold_count,
    discount: (a, b) => b.discount_pct - a.discount_pct,
    new: (a, b) => b.created_at.localeCompare(a.created_at),
  };
  items.sort(by[q.sort ?? "best"]);

  const limit = Math.min(Math.max(q.limit ?? 12, 1), 48);
  const page = Math.max(q.page ?? 1, 1);
  const end = page * limit;
  return { items: items.slice(end - limit, end), total: items.length, nextPage: end < items.length ? page + 1 : null };
}

export async function getProduct(slug: string): Promise<Product | null> {
  return (await getAllProducts()).find((p) => p.slug === slug) ?? null;
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  const all = new Map((await getAllProducts()).map((p) => [p.id, p]));
  return ids.map((id) => all.get(id)).filter((p): p is Product => Boolean(p));
}

export async function getReviews(product: Product): Promise<Review[]> {
  const db = publicSupabase();
  if (!db) return [];
  const { data, error } = await db
    .from("reviews").select("*").eq("product_id", product.id)
    .order("created_at", { ascending: false }).limit(30).returns<Review[]>();
  if (error) throw new Error(`Could not load reviews: ${error.message}`);
  return data;
}

const pairs: Record<CategorySlug, CategorySlug[]> = {
  sofas: ["tables", "decor"], beds: ["storage", "lighting"], chairs: ["tables", "decor"],
  tables: ["chairs", "lighting"], storage: ["decor", "lighting"], lighting: ["decor", "tables"],
  decor: ["lighting", "storage"], outdoor: ["lighting", "decor"], kids: ["storage", "decor"],
  office: ["lighting", "storage"], industrial: ["storage", "office"],
};

/** The product plus two popular matches. Stable, so the API can verify bundles. */
export async function getBundle(product: Product): Promise<Product[]> {
  if (!getShop().rewards) return []; // Never give away a discount the owner did not set.
  const all = await getAllProducts();
  const extras = pairs[categorySlug(product.category_id)].map(
    (cat) =>
      all
        .filter((p) => p.id !== product.id && categorySlug(p.category_id) === cat && p.base_price < 4500)
        .sort((a, b) => b.sold_count - a.sold_count || a.id.localeCompare(b.id))[0],
  );
  const items = [product, ...extras.filter((p): p is Product => Boolean(p))];
  return items.length > 1 ? items : [];
}

export async function getRelated(product: Product, limit = 12): Promise<Product[]> {
  const all = await getAllProducts();
  const rank = (p: Product) => (p.category_id === product.category_id ? 1e9 : 0) + popularity(p);
  return all.filter((p) => p.id !== product.id).sort((a, b) => rank(b) - rank(a)).slice(0, limit);
}

export async function getCoupons(): Promise<Coupon[]> {
  const db = adminSupabase();
  if (!db) return hasSupabase || !getShop().rewards ? [] : buildCoupons();
  const { data, error } = await db.from("coupons").select("*").returns<(Coupon & { used_count: number })[]>();
  if (error) throw new Error(`Could not load coupons: ${error.message}`);
  return data
    .filter((c) => c.usage_limit === null || c.used_count < c.usage_limit)
    .map(({ used_count: _used, ...c }) => c);
}
export const getPublicCoupons = async () =>
  (await getCoupons()).filter((c) => c.source === "public" && new Date(c.expires_at) > new Date());
export async function findCoupon(code: string): Promise<Coupon | null> {
  return (await getCoupons()).find((c) => c.code === code.trim().toUpperCase()) ?? null;
}
