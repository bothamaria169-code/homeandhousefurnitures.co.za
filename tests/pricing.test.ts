import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCoupons } from "../src/data/coupons";
import { buildProducts } from "../src/data/products";
import { categories } from "../src/data/categories";
import { provinceFromCode } from "../src/lib/address";
import { bestCoupon as bestWith, couponProblem, quote as quoteWith, type PriceLine } from "../src/lib/pricing";
import { productSchema, settingsSchema } from "../src/lib/shop-types";
import { shippingRules } from "../src/lib/site";
import { checkoutSchema } from "../src/lib/checkout-schema";
import { quoteSchema } from "../src/lib/quote-schema";
import { money } from "../src/lib/utils";
import type { Coupon, ShippingMethod } from "../src/lib/types";

const quote = (l: PriceLine[], c: Coupon | null, m: ShippingMethod) => quoteWith(l, c, m, shippingRules);
const bestCoupon = (l: PriceLine[], c: Coupon[], m: ShippingMethod) => bestWith(l, c, m, shippingRules);

const line = (productId: string, unitPrice: number, qty = 1, extra: Partial<PriceLine> = {}): PriceLine => ({ productId, unitPrice, qty, freeShipping: false, ...extra });
const coupon = (c: Partial<Coupon>): Coupon => ({ id: "x", code: "X", label: "", type: "fixed", value: 0, min_spend: 0, expires_at: "2999-01-01", usage_limit: null, source: "public", ...c });

test("empty cart costs nothing", () => assert.equal(quote([], null, "express").total, 0));

test("shipping is charged below R499 and free from R499", () => {
  assert.equal(quote([line("a", 498.99)], null, "standard").total, 597.99);
  assert.equal(quote([line("a", 498.99)], null, "standard").toFreeShipping, 0.01);
  assert.equal(quote([line("a", 499)], null, "standard").shipping, 0);
  assert.equal(quote([line("a", 5, 1, { freeShipping: true })], null, "standard").shipping, 0);
  assert.equal(quote([line("a", 5000)], null, "express").shipping, 249);
});

test("fixed coupons never push a total below zero", () => {
  const q = quote([line("a", 600)], coupon({ value: 1000 }), "standard");
  assert.equal(q.couponDiscount, 600);
  assert.equal(q.total, 0);
});

test("percent coupons round to the cent and apply after the bundle discount", () => {
  const b = { id: "a", productIds: ["a", "b"] };
  const q = quote([line("a", 1000, 1, { bundle: b }), line("b", 500.5, 1, { bundle: b })], coupon({ type: "percent", value: 15 }), "standard");
  assert.equal(q.bundleDiscount, 150.05);
  assert.equal(q.couponDiscount, 202.57);
  assert.equal(q.total, 1147.88);
});

test("bundle discount needs every piece, and covers complete sets only", () => {
  const b = { id: "a", productIds: ["a", "b"] };
  assert.equal(quote([line("a", 100, 1, { bundle: b })], null, "standard").bundleDiscount, 0);
  assert.equal(quote([line("a", 100, 3, { bundle: b }), line("b", 50, 2, { bundle: b })], null, "standard").bundleDiscount, 30);
});

test("coupons respect minimum spend and expiry", () => {
  assert.match(couponProblem(coupon({ min_spend: 50 }), 40) ?? "", /R10 more/);
  assert.match(couponProblem(coupon({ expires_at: "2020-01-01" }), 40) ?? "", /expired/);
  assert.equal(quote([line("a", 40)], coupon({ value: 5, min_spend: 50 }), "standard").discount, 0);
});

test("best coupon picks the biggest saving, or nothing", () => {
  const list = [coupon({ code: "A", value: 5 }), coupon({ code: "B", type: "percent", value: 10 }), coupon({ code: "C", value: 90, min_spend: 999 })];
  assert.equal(bestCoupon([line("a", 100)], list, "standard")?.code, "B");
  assert.equal(bestCoupon([line("a", 40)], list, "standard")?.code, "A");
  assert.equal(bestCoupon([], list, "standard"), null);
});

test("catalogue: 40+ products, every category, sane prices, discounts and stock", () => {
  const products = buildProducts();
  assert.ok(products.length >= 40);
  assert.equal(categories.length, 11);
  for (const c of categories.filter((x) => x.slug !== "industrial")) assert.ok(products.some((p) => p.category_id === c.id), c.name);
  assert.equal(new Set(products.map((p) => p.slug)).size, products.length);
  assert.equal(new Set(products.flatMap((p) => p.variants.map((v) => v.sku))).size, products.flatMap((p) => p.variants).length);
  for (const p of products) {
    assert.ok(p.sale_price >= 250 && p.sale_price <= 11000, `${p.name} price`);
    assert.ok(p.discount_pct >= 20 && p.discount_pct <= 70, `${p.name} discount ${p.discount_pct}`);
    assert.equal(p.variants.reduce((s, v) => s + v.stock, 0), p.stock, `${p.name} stock`);
    if (p.is_flash_sale) assert.ok(new Date(p.flash_ends_at ?? 0) > new Date());
  }
});

test("coupon codes are unique and unexpired", () => {
  const cs = buildCoupons();
  assert.equal(new Set(cs.map((c) => c.code)).size, cs.length);
  for (const c of cs) assert.ok(new Date(c.expires_at) > new Date());
});

test("postal code fills in the province", () => {
  assert.equal(provinceFromCode("2196"), "Gauteng");
  assert.equal(provinceFromCode("8001"), "Western Cape");
  assert.equal(provinceFromCode("abc"), null);
});

test("money is shown in rand", () => {
  assert.equal(money(269), "R269");
  assert.equal(money(6499), "R6,499");
  assert.equal(money(1234567.5), "R1,234,567.50");
});

test("collection is free and needs no address", () => {
  assert.equal(quote([line("a", 100)], null, "collection").total, 100);
  const who = { name: "Thandi M", phone: "0821234567", line1: "1 Main St", line2: "", city: "", state: "", zip: "", country: "ZA" as const };
  const body = { items: [{ variantId: "x", qty: 1 }], couponCode: null, expectedTotal: 100, express: false, email: "a@b.co", address: who };
  const ok = checkoutSchema.parse({ ...body, shippingMethod: "collection" });
  assert.equal(ok.address?.line1, ""); // not kept
  assert.equal(checkoutSchema.safeParse({ ...body, shippingMethod: "standard" }).success, false);
  assert.equal(checkoutSchema.safeParse({ ...body, shippingMethod: "collection", address: { ...who, phone: "12" } }).success, false);
});
test("the sample catalogue claims no reviews or sales", () => {
  assert.ok(buildProducts().every((p) => p.sold_count === 0 && p.rating === 0 && p.review_count === 0 && !p.is_best_seller));
});
test("quote requests need contact details, items and a delivery area", () => {
  const q = { name: "Sipho", company: "", email: "s@b.co", phone: "0821234567", kind: "Industrial or business", items: [{ what: "Workbench", qty: 12 }], delivery: "I'll collect", area: "", notes: "", website: "" };
  assert.ok(quoteSchema.safeParse(q).success);
  assert.equal(quoteSchema.safeParse({ ...q, delivery: "Deliver to me" }).success, false);
  assert.equal(quoteSchema.safeParse({ ...q, items: [{ what: "Workbench", qty: 0 }] }).success, false);
});

test("delivery follows the owner's settings", () => {
  const rules = { ...shippingRules, standardFee: 350, freeThreshold: null, expressFee: 700 };
  const q = quoteWith([line("a", 90000)], null, "standard", rules);
  assert.deepEqual([q.shipping, q.toFreeShipping, q.freeStandard], [350, 0, false]);
  assert.equal(quoteWith([line("a", 100)], null, "express", rules).shipping, 700);
  assert.equal(quoteWith([line("a", 100, 1, { freeShipping: true })], null, "standard", rules).shipping, 0);
});
test("admin product rules", () => {
  const opt = { id: null, color: "", size: "", extra: 0, stock: 3 };
  const p = { name: "Steel bench", category: "industrial", description: "Heavy duty steel bench.", price: 2500, was: null, photos: [], options: [opt], dimensions: "", specs: "", care: "", freeDelivery: false, visible: false };
  const bad = (x: object) => !productSchema.safeParse({ ...p, ...x }).success;
  assert.ok(!bad({}));
  assert.ok(bad({ visible: true }), "needs a photo to be shown");
  assert.ok(bad({ was: 2000 }), "old price must be higher");
  assert.ok(bad({ photos: ["/photos/../shop.db"] }));
  assert.ok(bad({ options: [opt, opt] }), "duplicate option");
  assert.ok(bad({ options: [{ ...opt, color: "Red" }, opt] }), "missing colour");
  assert.ok(!settingsSchema.safeParse({}).success);
});
