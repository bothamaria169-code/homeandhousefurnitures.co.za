import Link from "next/link";
import { ProductImage } from "@/components/product/product-image";
import { Button } from "@/components/ui/button";
import { Card, PageTitle } from "@/components/ui/misc";
import { requireAdmin } from "@/lib/admin-auth";
import { listOwnProducts } from "@/lib/db";
import { hasSupabase } from "@/lib/env";
import { cn, money } from "@/lib/utils";

export default function Page() {
  requireAdmin();
  const products = listOwnProducts();
  return (
    <>
      <div className="flex items-end justify-between gap-3"><PageTitle title="Products" /><Button asChild className="mb-4"><Link href="/admin/products/new">Add a product</Link></Button></div>
      {hasSupabase && <p className="mb-3 rounded-xl bg-accent-soft p-3">This site is connected to Supabase, so shoppers see the products stored there and not these.</p>}
      {!products.length ? <Card><p>No products yet. Add your first one and it can replace the samples.</p></Card> : (
        <Card className="py-1"><ul className="divide-y divide-line">{products.map((p) => {
          const stock = p.options.reduce((s, o) => s + o.stock, 0);
          return (
            <li key={p.id}><Link href={`/admin/products/${p.id}`} className="flex items-center gap-3 py-3 hover:bg-surface">
              <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg"><ProductImage src={p.photos[0] ?? ""} alt="" category={p.category} sizes="56px" /></span>
              <span className="min-w-0 flex-1"><b className="block truncate">{p.name}</b><span className={cn("text-xs", stock ? "text-ink-muted" : "font-semibold text-danger-dark")}>{money(p.price)} · {stock ? `${stock} in stock` : "Sold out"}</span></span>
              <span className={cn("rounded-full px-3 py-1 text-xs font-bold", p.visible ? "bg-success-soft text-success" : "bg-line text-ink")}>{p.visible ? "Showing" : "Hidden"}</span>
            </Link></li>
          );
        })}</ul></Card>
      )}
    </>
  );
}
