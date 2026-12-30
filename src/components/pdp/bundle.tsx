"use client";
import { Plus } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";
import { toast } from "sonner";
import { ProductImage } from "@/components/product/product-image";
import { Button } from "@/components/ui/button";
import { categorySlug } from "@/data/categories";
import { BUNDLE_DISCOUNT_PCT } from "@/lib/site";
import type { Product } from "@/lib/types";
import { money } from "@/lib/utils";
import { defaultVariant } from "@/lib/variants";
import { useCart } from "@/store/cart";
import { useUi } from "@/store/ui";

export function Bundle({ items }: { items: Product[] }) {
  const add = useCart((s) => s.add);
  const open = useUi((s) => s.open);
  const anchor = items[0];
  if (!anchor || items.some((p) => p.stock === 0)) return null;
  // Uses the variant we will actually add, so the price shown is the price paid.
  const price = items.reduce((s, p) => s + p.sale_price + (defaultVariant(p)?.price_delta ?? 0), 0);
  const saving = Math.round(price * BUNDLE_DISCOUNT_PCT) / 100;

  const addAll = () => {
    const bundle = { id: anchor.id, productIds: items.map((p) => p.id) };
    const added = items.map((p) => { const v = defaultVariant(p); return v ? add(p, v, 1, bundle) : 0; });
    if (added.every((n) => n > 0)) toast.success(`Bundle added. You saved ${money(saving)}!`);
    else toast.error("Part of this bundle has reached its stock or order limit.");
    open("cart");
  };
  return (
    <section aria-label="Frequently bought together" className="rounded-xl bg-white p-4">
      <h2 className="mb-3 text-lg">Frequently bought together</h2>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <ul className="flex flex-1 items-start gap-1.5">
          {items.map((p, i) => (
            <Fragment key={p.id}>
              {i > 0 && <li aria-hidden className="mt-9 text-ink-muted"><Plus size={16} /></li>}
              <li className="min-w-0 max-w-32 flex-1">
                <Link href={`/product/${p.slug}`}>
                  <span className="relative block aspect-square overflow-hidden rounded-lg"><ProductImage src={p.images[0] ?? ""} alt="" category={categorySlug(p.category_id)} sizes="128px" /></span>
                  <span className="mt-1 line-clamp-2 text-2xs">{p.name}</span>
                </Link>
                <span className="price text-sm text-danger-dark">{money(p.sale_price + (defaultVariant(p)?.price_delta ?? 0))}</span>
              </li>
            </Fragment>
          ))}
        </ul>
        <div className="sm:w-56 sm:text-right">
          <p className="text-xs text-ink-muted">Together: <s>{money(price)}</s></p>
          <p className="price text-2xl text-danger-dark">{money(price - saving)}</p>
          <p className="mb-2 text-xs font-bold text-success">Extra {BUNDLE_DISCOUNT_PCT}% off the set</p>
          <Button className="w-full" onClick={addAll}>Add all {items.length} to cart</Button>
        </div>
      </div>
    </section>
  );
}
