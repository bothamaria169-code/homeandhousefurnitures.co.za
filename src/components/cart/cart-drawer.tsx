"use client";
import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/dialog";
import { useCartView } from "@/store/hooks";
import { useUi } from "@/store/ui";
import { CartLineRow, CheckoutButtons, FreeShippingBar, PromoCode, Summary, Upsells } from "./cart-parts";

export default function CartDrawer() {
  const { panel, close } = useUi();
  const view = useCartView();
  return (
    <Sheet open={panel === "cart"} onClose={close} title={`Your cart (${view.totals.itemCount})`}>
      {view.lines.length === 0 ? (
        <div className="flex-1 overflow-y-auto p-3">
          <EmptyState icon={<ShoppingCart />} title="Your cart is empty" body="Find something you love and it will wait for you here." />
          <Button asChild className="mx-auto flex w-fit"><Link href="/shop" onClick={close}>Start shopping</Link></Button>
        </div>
      ) : (
        <>
          <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4">
            <FreeShippingBar view={view} />
            <ul className="divide-y divide-line">{view.lines.map((l) => <CartLineRow key={l.key} line={l} />)}</ul>
            <Upsells />
            <PromoCode view={view} />
          </div>
          <div className="space-y-3 border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <Summary view={view} />
            <CheckoutButtons onNavigate={close} />
            <Link href="/cart" onClick={close} className="block py-1 text-center text-xs font-semibold underline">View full cart</Link>
          </div>
        </>
      )}
    </Sheet>
  );
}
