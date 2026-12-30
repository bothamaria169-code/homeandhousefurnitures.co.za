import type { MetadataRoute } from "next";
import { categories } from "@/data/categories";
import { getAllProducts } from "@/lib/catalog";
import { site } from "@/lib/site";
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/shop", "/quote", "/coupons", "/referral", "/support", "/about", "/returns", "/terms", "/privacy"].map((p) => ({ url: `${site.url}${p}` }));
  const cats = categories.map((c) => ({ url: `${site.url}/shop?category=${c.slug}` }));
  const products = (await getAllProducts()).map((p) => ({ url: `${site.url}/product/${p.slug}`, lastModified: p.created_at }));
  return [...pages, ...cats, ...products];
}
