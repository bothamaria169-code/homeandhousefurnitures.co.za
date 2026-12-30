/**
 * Fills Supabase with the catalogue: 10 categories, 50 products and coupons.
 *
 *   npm run db:seed              demo store, including sample reviews and sold counts
 *   npm run db:seed -- --clean   launch store: no reviews, ratings or sold counts
 *
 * Safe to run again: rows are matched by id and updated. That also resets
 * stock and prices to the values in src/data, so do not run it on a live store.
 */
import { createClient } from "@supabase/supabase-js";
import { categories } from "../src/data/categories";
import { buildCoupons } from "../src/data/coupons";
import { buildProducts } from "../src/data/products";
import { buildReviews } from "../src/data/reviews";

const clean = process.argv.includes("--clean");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local first.");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });

async function upsert(table: string, rows: Record<string, unknown>[]) {
  const { error } = await db.from(table).upsert(rows);
  if (error) throw new Error(`${table}: ${error.message}`);
  console.log(`  ${table}: ${rows.length}`);
}

async function main() {
  const products = buildProducts();
  // Real sales need a fixed end. The demo gives flash items a 24-hour window.
  const flashEnd = new Date(Date.now() + 24 * 3_600_000).toISOString();
  console.log(clean ? "Seeding a clean launch catalogue" : "Seeding the demo catalogue");
  await upsert("categories", categories.map((c) => ({ ...c })));
  await upsert("products", products.map(({ variants: _v, discount_pct: _d, ...p }) => ({
    ...p,
    flash_ends_at: p.is_flash_sale ? flashEnd : null,
    ...(clean ? { sold_count: 0, rating: 0, review_count: 0, is_best_seller: false } : {}),
  })));
  await upsert("variants", products.flatMap((p) => p.variants).map((v) => ({ ...v })));
  await upsert("coupons", buildCoupons().map((c) => ({ ...c })));
  if (!clean) await upsert("reviews", products.flatMap((p) => buildReviews(p)).map((r) => ({ ...r })));
  console.log("Done.");
}
main().catch((e: unknown) => {
  console.error("Seed failed:", e instanceof Error ? e.message : e);
  process.exit(1);
});
