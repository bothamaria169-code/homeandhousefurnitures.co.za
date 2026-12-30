import "server-only";
import { categorySlug } from "@/data/categories";
import { getAllProducts } from "./catalog";
import type { Order, OrderItem } from "./types";
import { variantLabel } from "./variants";

export type OrderRow = Omit<Order, "items" | "demo"> & {
  order_items: Pick<OrderItem, "id" | "variant_id" | "qty" | "unit_price">[];
};
export const ORDER_COLUMNS =
  "id, order_number, status, email, subtotal, discount, shipping, total, coupon_code, shipping_method, shipping_address, created_at, order_items(id, variant_id, qty, unit_price)";

/** Joins catalogue names and images onto stored order rows. */
export async function hydrateOrders(rows: OrderRow[]): Promise<Order[]> {
  const products = await getAllProducts();
  return rows.map(({ order_items, ...row }) => ({
    ...row,
    demo: false,
    items: order_items.map((i) => {
      const p = products.find((x) => x.variants.some((v) => v.id === i.variant_id));
      const v = p?.variants.find((x) => x.id === i.variant_id);
      return {
        ...i,
        product_id: p?.id ?? "", slug: p?.slug ?? "", name: p?.name ?? "Discontinued item",
        variant_label: v ? variantLabel(v) : "", image: p?.images[0] ?? "",
        category: p ? categorySlug(p.category_id) : "decor",
      };
    }),
  }));
}
