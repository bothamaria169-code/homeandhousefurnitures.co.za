import { Check, Circle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, PageTitle } from "@/components/ui/misc";
import { requireAdmin } from "@/lib/admin-auth";
import { countInbox, getSettings, listOwnProducts } from "@/lib/db";
import { getShop } from "@/lib/shop";
import { plural } from "@/lib/utils";

export default function Page() {
  requireAdmin();
  const { live } = getShop();
  const products = listOwnProducts();
  const shown = products.filter((p) => p.visible).length;
  const steps = [
    { done: getSettings() !== null, text: "Save your contact, delivery and returns details", href: "/admin/settings", cta: "Open settings" },
    { done: shown > 0, text: "Add a real product with your own photo and show it in the store", href: "/admin/products/new", cta: "Add a product" },
  ];
  const tile = "rounded-xl bg-white p-4 hover:shadow";
  return (
    <>
      <PageTitle title={live ? "Your store is showing your products" : "Get your store ready"} sub={live ? "Shoppers see your own products and details." : "Shoppers see sample products and a preview notice until both steps are done."} />
      {!live && <Card className="mb-3"><ul className="divide-y divide-line">{steps.map((s) => (
        <li key={s.text} className="flex flex-wrap items-center gap-3 py-3">{s.done ? <Check className="text-success" aria-label="Done" /> : <Circle className="text-ink-muted" aria-label="To do" />}<span className="min-w-0 flex-1 basis-52 font-medium">{s.text}</span>{!s.done && <Button asChild size="sm"><Link href={s.href}>{s.cta}</Link></Button>}</li>
      ))}</ul></Card>}
      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/admin/products" className={tile}><b className="block text-lg">{plural(products.length, "product")}</b><span className="text-ink-muted">{shown} showing in the store</span></Link>
        <Link href="/admin/inbox" className={tile}><b className="block text-lg">{plural(countInbox(), "request")} waiting</b><span className="text-ink-muted">Quotes and messages</span></Link>
      </div>
      {live && <p className="mt-4 text-ink-muted">Online payment isn&apos;t open yet, so shoppers send you their cart as a quote request.</p>}
    </>
  );
}
