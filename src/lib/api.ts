import type { Coupon, Product, ProductPage } from "./types";

/** Browser-side fetch helper: returns typed JSON or throws an Error with a readable message. */
export async function getJson<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new Error("You seem to be offline. Check your connection and try again.");
  }
  const body = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok || !body) throw new Error(body?.error ?? "Something went wrong. Please try again.");
  return body;
}

export const fetchProducts = (params: string, signal?: AbortSignal) =>
  getJson<ProductPage>(`/api/products?${params}`, signal ? { signal } : undefined);

export async function fetchByIds(ids: string[], signal?: AbortSignal): Promise<Product[]> {
  if (!ids.length) return [];
  return (await fetchProducts(`ids=${ids.join(",")}`, signal)).items;
}
export async function lookupCoupon(code: string): Promise<Coupon> {
  const { coupons } = await getJson<{ coupons: Coupon[] }>(`/api/coupons?code=${encodeURIComponent(code.trim())}`);
  const c = coupons[0];
  if (!c) throw new Error("We don't recognise that code.");
  return c;
}
