import { Armchair } from "lucide-react";
import { ProductRail } from "@/components/product/product-rail";
import { EmptyState } from "@/components/ui/misc";
import { queryProducts } from "@/lib/catalog";
export async function NotFoundPage() {
  const deals = await queryProducts({ sort: "discount", limit: 12 });
  return <div className="space-y-6 pt-6"><h1 className="sr-only">Page not found</h1><EmptyState icon={<Armchair />} title="This page has left the building" body="The link is broken or the product is gone. There is plenty more to see, though." cta="See all furniture" href="/shop" /><ProductRail title="You might like" products={deals.items} href="/shop" /></div>;
}
