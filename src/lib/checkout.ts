import "server-only";
import { categorySlug } from "@/data/categories";
import { findCoupon, getAllProducts, getBundle } from "./catalog";
import { couponProblem, quote, type PriceLine, type Quote } from "./pricing";
import { getShop } from "./shop";
import { MAX_QTY } from "./site";
import type { Coupon, OrderItem, ShippingMethod } from "./types";
import { variantLabel } from "./variants";

export interface CheckoutItem {
  variantId: string;
  qty: number;
  bundleId?: string | undefined;
}
export class CheckoutError extends Error {}

/** Rebuilds the order from ids and quantities only. No client price is trusted. */
export async function priceOrder(items: CheckoutItem[], couponCode: string | null, method: ShippingMethod) {
  const { rules } = getShop();
  if (method === "express" && rules.expressFee === null) throw new CheckoutError("Express delivery isn't offered right now. Please choose another option.");
  const products = await getAllProducts();
  const lines: PriceLine[] = [];
  const orderItems: Omit<OrderItem, "id">[] = [];
  const wanted = new Map<string, number>();

  for (const item of items) {
    const product = products.find((p) => p.variants.some((v) => v.id === item.variantId));
    const variant = product?.variants.find((v) => v.id === item.variantId);
    if (!product || !variant) throw new CheckoutError("An item in your cart is no longer available. Remove it to continue.");

    const qty = (wanted.get(variant.id) ?? 0) + item.qty;
    wanted.set(variant.id, qty);
    if (qty > MAX_QTY) throw new CheckoutError(`You can buy up to ${MAX_QTY} of ${product.name} per order.`);
    if (qty > variant.stock) {
      throw new CheckoutError(
        variant.stock > 0
          ? `Only ${variant.stock} left of ${product.name} (${variantLabel(variant)}). Lower the quantity to continue.`
          : `${product.name} (${variantLabel(variant)}) just sold out. Remove it to continue.`,
      );
    }

    const anchor = item.bundleId ? products.find((p) => p.id === item.bundleId) : undefined;
    const bundle = anchor ? { id: anchor.id, productIds: (await getBundle(anchor)).map((p) => p.id) } : undefined;
    const unitPrice = Math.round((product.sale_price + variant.price_delta) * 100) / 100;
    lines.push({ productId: product.id, unitPrice, qty: item.qty, freeShipping: product.free_shipping, bundle });
    orderItems.push({
      product_id: product.id,
      variant_id: variant.id,
      slug: product.slug,
      name: product.name,
      variant_label: variantLabel(variant),
      image: product.images[0] ?? "",
      category: categorySlug(product.category_id),
      qty: item.qty,
      unit_price: unitPrice,
    });
  }

  let coupon: Coupon | null = null;
  if (couponCode) {
    coupon = await findCoupon(couponCode);
    if (!coupon) throw new CheckoutError("That coupon is no longer valid. Remove it to continue.");
    const base = quote(lines, null, method, rules);
    const problem = couponProblem(coupon, base.subtotal - base.bundleDiscount);
    if (problem) throw new CheckoutError(problem);
    if (coupon.type === "shipping" && method === "collection") throw new CheckoutError("Collection is already free. Remove the free delivery coupon to continue.");
  }
  const totals: Quote = quote(lines, coupon, method, rules);
  return { orderItems, totals, coupon };
}

const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export function newOrderNumber(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return `HH-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}
