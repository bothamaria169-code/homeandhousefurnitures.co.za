import { Armchair } from "lucide-react";
import type { Metadata } from "next";
import { ProductRail } from "@/components/product/product-rail";
import { EmptyState } from "@/components/ui/misc";
import { queryProducts } from "@/lib/catalog";
export const metadata: Metadata = { title: "Page not found" };
export default async function NotFound() {
  const deals = await queryProducts({ sort: "discount", limit: 12 });
  return <div className="space-y-6 pt-6"><h1 className="sr-only">Page not found</h1><EmptyState icon={<Armchair />} title="This page has left the building" body="The link is broken or the product is gone. These deals are very much here, though." cta="Shop all deals" href="/shop" /><ProductRail title="Biggest discounts today" products={deals.items} href="/shop?sort=discount" /></div>;
}
