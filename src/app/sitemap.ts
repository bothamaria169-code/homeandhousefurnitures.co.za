import type { MetadataRoute } from "next";
import { categories } from "@/data/categories";
import { getAllProducts } from "@/lib/catalog";
import { getShop } from "@/lib/shop";
import { site } from "@/lib/site";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/shop", "/quote", ...(getShop().rewards ? ["/coupons", "/referral"] : []), "/support", "/about", "/returns", "/terms", "/privacy"].map((p) => ({ url: `${site.url}${p}` }));
  const cats = categories.map((c) => ({ url: `${site.url}/shop?category=${c.slug}` }));
  const products = (await getAllProducts()).map((p) => ({ url: `${site.url}/product/${p.slug}`, lastModified: p.created_at }));
  return [...pages, ...cats, ...products];
}
