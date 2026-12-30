/** Domain types. Field names mirror the SQL columns in supabase/migrations. */

export type CategorySlug =
  | "sofas" | "beds" | "chairs" | "tables" | "storage"
  | "lighting" | "decor" | "outdoor" | "kids" | "office" | "industrial";

export interface Category {
  id: string;
  name: string;
  slug: CategorySlug;
  icon: string;
  image: string;
}

export interface Variant {
  id: string;
  product_id: string;
  color: string | null;
  size: string | null;
  material: string | null;
  price_delta: number;
  stock: number;
  sku: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  category_id: string;
  images: string[];
  base_price: number;
  sale_price: number;
  discount_pct: number;
  stock: number;
  sold_count: number;
  rating: number;
  review_count: number;
  is_flash_sale: boolean;
  flash_ends_at: string | null;
  is_best_seller: boolean;
  free_shipping: boolean;
  specs: Record<string, string>;
  dimensions: string;
  care: string;
  created_at: string;
  variants: Variant[];
}

export interface Review {
  id: string;
  product_id: string;
  user_id: string | null;
  author_name: string;
  rating: number;
  title: string;
  body: string;
  images: string[];
  verified_purchase: boolean;
  created_at: string;
}

export type CouponType = "fixed" | "percent" | "shipping";
/** `public` coupons are listed in the coupon center; the rest are rewards. */
export type CouponSource = "public" | "wheel" | "checkin" | "coins";

export interface Coupon {
  id: string;
  code: string;
  label: string;
  type: CouponType;
  value: number;
  min_spend: number;
  expires_at: string;
  usage_limit: number | null;
  source: CouponSource;
}

export type ShippingMethod = "standard" | "express" | "collection";

/** For collection orders only the name and phone are filled in. */
export interface Address {
  name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  /** Province. */
  state: string;
  /** Postal code. */
  zip: string;
  country: "ZA";
}

export type OrderStatus = "pending" | "paid" | "packed" | "shipped" | "delivered" | "cancelled";

export interface OrderItem {
  id: string;
  product_id: string;
  variant_id: string;
  slug: string;
  name: string;
  variant_label: string;
  image: string;
  category: CategorySlug;
  qty: number;
  unit_price: number;
}

export interface Order {
  id: string;
  order_number: string;
  status: OrderStatus;
  email: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  coupon_code: string | null;
  shipping_method: ShippingMethod;
  shipping_address: Address | null;
  created_at: string;
  items: OrderItem[];
  /** True when no real payment was taken (payments not configured). */
  demo: boolean;
}

export type SortKey = "best" | "price-asc" | "price-desc" | "sold" | "discount" | "new";

export interface ProductQuery {
  q?: string;
  category?: string;
  min?: number;
  max?: number;
  rating?: number;
  freeShipping?: boolean;
  flash?: boolean;
  bestSeller?: boolean;
  sort?: SortKey;
  page?: number;
  limit?: number;
}

export interface ProductPage {
  items: Product[];
  total: number;
  nextPage: number | null;
}
