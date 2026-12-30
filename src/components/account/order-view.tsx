"use client";
import { Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductImage } from "@/components/product/product-image";
import { useShop } from "@/components/shop-context";
import { currentStatus, orderEta, stepsFor } from "@/lib/order-status";
import type { Order } from "@/lib/types";
import { cn, fullDate, money } from "@/lib/utils";

export function Timeline({ order }: { order: Order }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { if (!order.demo) return; const t = setInterval(() => setNow(Date.now()), 10_000); return () => clearInterval(t); }, [order.demo]);
  const status = currentStatus(order, now);
  if (status === "cancelled" || status === "pending") return <p className="rounded-lg bg-accent-soft p-3 text-sm">{status === "pending" ? "Waiting for your payment to clear." : "This order was cancelled."}</p>;
  const steps = stepsFor(order);
  const at = steps.findIndex((s) => s.status === status);
  return (
    <ol className="flex" aria-label="Order progress">
      {steps.map((s, i) => (
        <li key={s.status} aria-current={i === at ? "step" : undefined} className="relative flex flex-1 flex-col items-center text-center">
          {i > 0 && <span aria-hidden className={cn("absolute right-1/2 top-3.5 h-1 w-full", i <= at ? "bg-success" : "bg-line")} />}
          <span className={cn("relative z-10 grid h-8 w-8 place-items-center rounded-full text-xs font-bold", i <= at ? "bg-success text-white" : "bg-line text-ink-muted")}>{i <= at ? <Check size={16} aria-label="Done" /> : i + 1}</span>
          <span className="mt-1 text-xs font-bold">{s.label}</span><span className="hidden px-1 text-2xs text-ink-muted sm:block">{s.note}</span>
        </li>
      ))}
    </ol>
  );
}

export function OrderCard({ order: o }: { order: Order }) {
  const { rules, collection } = useShop();
  return (
    <article className="space-y-4 rounded-xl bg-white p-4" aria-label={`Order ${o.order_number}`}>
      <header className="flex flex-wrap items-baseline justify-between gap-2"><div><h3 className="text-sm">{o.order_number}</h3><p className="text-xs text-ink-muted">{fullDate(o.created_at)}{o.demo && " · Demo order"}</p></div><p className="text-xs">{o.shipping_method === "collection" ? <>Collection: <b>{collection || "Address to be confirmed"}</b><br />{orderEta(o, rules)}</> : <>Estimated arrival <b>{orderEta(o, rules)}</b></>}</p></header>
      <Timeline order={o} />
      <ul className="space-y-2">{o.items.map((i) => (
        <li key={i.id} className="flex items-center gap-3 text-xs"><span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md"><ProductImage src={i.image} alt="" category={i.category} sizes="48px" /></span>
          <span className="min-w-0 flex-1">{i.slug ? <Link href={`/product/${i.slug}`} className="font-medium hover:underline">{i.name}</Link> : i.name}<span className="block text-ink-muted">{i.variant_label} · Qty {i.qty}</span></span><b className="tabular-nums">{money(i.unit_price * i.qty)}</b></li>
      ))}</ul>
      <p className="border-t border-line pt-3 text-right text-xs text-ink-muted">{o.discount > 0 && <>Discounts −{money(o.discount)} · </>}{o.shipping_method === "collection" ? "Collection" : "Delivery"} {o.shipping ? money(o.shipping) : "free"} · <b className="text-sm text-ink">Total {money(o.total)}</b></p>
    </article>
  );
}
