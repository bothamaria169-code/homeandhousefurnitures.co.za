"use client";
import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, EmptyState, PageTitle, Skeleton } from "@/components/ui/misc";
import { RecentRail } from "@/components/product/products-by-id";
import { money } from "@/lib/utils";
import { useShop } from "@/components/shop-context";
import { useCartView } from "@/store/hooks";
import { CartLineRow, CheckoutButtons, FreeShippingBar, PromoCode, Summary, Upsells } from "./cart-parts";

export function CartPage() {
  const { checkout, rewards } = useShop();
  const view = useCartView();
  if (!view.ready) return <div className="space-y-3 pt-6" role="status" aria-label="Loading your cart"><Skeleton className="h-9 w-40" /><Skeleton className="h-64" /></div>;
  if (!view.lines.length) return <div className="space-y-6 pt-6"><EmptyState icon={<ShoppingCart />} title="Your cart is empty" body="Find something you love and it will wait for you here." cta="Start shopping" href={rewards ? "/shop?flash=1" : "/shop"} /><RecentRail /></div>;
  return (
    <div className="pb-20 lg:pb-0">
      <PageTitle title="Your cart" />
      <div className="grid gap-3 lg:grid-cols-[1fr_380px] lg:gap-6">
        <div className="min-w-0 space-y-3">
          <FreeShippingBar view={view} />
          <Card className="py-1"><ul className="divide-y divide-line">{view.lines.map((l) => <CartLineRow key={l.key} line={l} />)}</ul></Card>
          <Card><Upsells /></Card>
        </div>
        <Card className="space-y-4 lg:sticky lg:top-32 lg:self-start"><h2 className="text-lg">Order summary</h2><PromoCode view={view} /><Summary view={view} /><CheckoutButtons /></Card>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-line bg-white p-2 pl-4 pb-[max(.5rem,env(safe-area-inset-bottom))] lg:hidden"><span className="price text-xl">{money(view.totals.total)}</span><Button asChild size="lg" className="flex-1"><Link href={checkout === "closed" ? "/quote?cart=1" : "/checkout"}>{checkout === "closed" ? "Ask for these" : "Checkout"}</Link></Button></div>
    </div>
  );
}
