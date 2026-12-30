import type { Metadata } from "next";
import { ShopView } from "@/components/shop/shop-view";
import { categories } from "@/data/categories";
import { queryProducts } from "@/lib/catalog";
import { parseQuery } from "@/lib/query";

type Props = { searchParams: Record<string, string | string[] | undefined> };
const toParams = (sp: Props["searchParams"]) =>
  new URLSearchParams(Object.entries(sp).flatMap(([k, v]) => (typeof v === "string" && !["page", "limit"].includes(k) ? [[k, v]] : [])));

function heading(sp: URLSearchParams): string {
  const q = parseQuery(sp);
  if (q.q) return `Results for “${q.q}”`;
  const cat = categories.find((c) => c.slug === q.category);
  if (cat) return cat.name === "Kids" || cat.name === "Office" ? `${cat.name} furniture` : cat.name;
  if (q.flash) return "Flash sale";
  if (q.bestSeller) return "Best sellers";
  return "All deals";
}
export function generateMetadata({ searchParams }: Props): Metadata {
  const sp = toParams(searchParams);
  const cat = categories.find((c) => c.slug === sp.get("category"));
  return {
    title: heading(sp),
    description: `Shop ${(cat?.name ?? "furniture").toLowerCase()} at 20-70% off with free shipping from R499.`,
    alternates: { canonical: cat ? `/shop?category=${cat.slug}` : "/shop" },
  };
}
export default async function ShopPage({ searchParams }: Props) {
  const sp = toParams(searchParams);
  const initial = await queryProducts(parseQuery(sp));
  return <div className="pb-6"><h1 className="mt-4 text-xl lg:text-2xl">{heading(sp)}</h1><ShopView initial={initial} search={sp.toString()} /></div>;
}
