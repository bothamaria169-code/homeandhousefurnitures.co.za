/**
 * Fills Supabase with the 10 categories and the coupons. Add your own products
 * in the Supabase table editor.
 *
 *   npm run db:seed                 categories and coupons
 *   npm run db:seed -- --samples    also the sample products, at zero stock so nobody can buy one
 *
 * Safe to run again: rows are matched by id and updated.
 */
import { createClient } from "@supabase/supabase-js";
import { categories } from "../src/data/categories";
import { buildCoupons } from "../src/data/coupons";
import { buildProducts } from "../src/data/products";

const samples = process.argv.includes("--samples");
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
  await upsert("categories", categories.map((c) => ({ ...c })));
  if (samples) {
    const products = buildProducts();
    await upsert("products", products.map(({ variants: _v, discount_pct: _d, ...p }) => ({ ...p, stock: 0, is_flash_sale: false, flash_ends_at: null })));
    await upsert("variants", products.flatMap((p) => p.variants).map((v) => ({ ...v, stock: 0 })));
  }
  await upsert("coupons", buildCoupons().map((c) => ({ ...c })));
  console.log("Done.");
}
main().catch((e: unknown) => {
  console.error("Seed failed:", e instanceof Error ? e.message : e);
  process.exit(1);
});
