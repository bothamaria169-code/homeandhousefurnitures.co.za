"use client";
import { CircleCheck, PackageSearch, Share2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { OrderCard } from "@/components/account/order-view";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { getJson } from "@/lib/api";
import { share } from "@/lib/share";
import { coinsFor, site } from "@/lib/site";
import { useCart } from "@/store/cart";
import { useHydrated } from "@/store/hooks";
import { useUser } from "@/store/user";

export function OrderConfirmation({ orderNumber, sessionId }: { orderNumber: string; sessionId: string | null }) {
  const ready = useHydrated();
  const order = useUser((s) => s.orders.find((o) => o.order_number === orderNumber));
  const signedIn = useUser((s) => s.profile !== null);
  const [error, setError] = useState<string | null>(null);

  // Back from Stripe: confirm the payment before celebrating.
  useEffect(() => {
    if (!sessionId) return;
    getJson<{ paid: boolean; orderNumber: string | null; email: string | null }>(`/api/checkout/confirm?session_id=${encodeURIComponent(sessionId)}`)
      .then((r) => {
        const s = useUser.getState();
        const o = s.orders.find((x) => x.order_number === r.orderNumber);
        if (!r.paid) return setError("Your payment is still processing. We'll email you as soon as it clears.");
        if (o?.status === "pending") {
          s.addOrder({ ...o, status: "paid", email: o.email || (r.email ?? "") }); // Also marks the coupon as used.
          s.addCoins(coinsFor(o.total));
        }
        useCart.getState().clear();
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Could not confirm the payment."));
  }, [sessionId]);

  if (!ready) return <div className="pt-8" role="status" aria-label="Loading your order"><Skeleton className="h-80" /></div>;
  if (error) return <div className="pt-8"><EmptyState icon={<PackageSearch />} title="We're checking your payment" body={error} cta="Contact support" href="/support" /></div>;
  if (!order) return <div className="pt-8"><EmptyState icon={<PackageSearch />} title="We can't find that order here" body="It may have been placed on another device. Look it up with your order number and email." cta="Track an order" href="/track" /></div>;
  if (order.status === "pending") return <div className="pt-8" role="status"><p className="mb-3 text-center font-semibold">Confirming your payment…</p><Skeleton className="h-80" /></div>;

  return (
    <div className="mx-auto max-w-2xl space-y-4 pt-6">
      <div className="text-center"><CircleCheck size={56} className="mx-auto text-success" aria-hidden /><h1 className="mt-2 text-2xl lg:text-3xl">Order confirmed!</h1>
        <p className="mt-1 text-ink-muted">{order.demo ? "This is a demo order: no payment was taken and nothing will ship." : `Thanks! We'll send updates to ${order.email}.`}</p>
        <p className="mt-2 font-semibold text-success">You earned {coinsFor(order.total)} coins</p></div>
      <OrderCard order={order} />
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-accent p-4"><div><h2 className="text-base">Share your haul</h2><p className="text-xs">Show your friends what you scored.</p></div>
        <Button variant="dark" onClick={() => void share(`My ${site.name} haul`, `I just saved big on ${order.items[0]?.name ?? "furniture"} at ${site.name}!`, `${window.location.origin}/product/${order.items[0]?.slug ?? ""}`)}><Share2 size={16} aria-hidden />Share</Button></div>
      {!signedIn && <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4"><div><h2 className="text-base">Save your details for next time</h2><p className="text-xs text-ink-muted">Make a free account and check out faster.</p></div><Button asChild variant="outline"><Link href="/login">Create account</Link></Button></div>}
      <Button asChild size="lg" className="w-full"><Link href="/shop">Keep shopping</Link></Button>
    </div>
  );
}
