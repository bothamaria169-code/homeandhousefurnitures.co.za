import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getShop } from "@/lib/shop";
import { GameStrip } from "@/components/home/sections";
import { CouponCard } from "@/components/rewards/coupon-card";
import { EmptyState, PageTitle } from "@/components/ui/misc";
import { getPublicCoupons } from "@/lib/catalog";
import { TicketPercent } from "lucide-react";
export const metadata: Metadata = { title: "Coupon center", description: "Collect coupons and we'll apply the best one at checkout." };
export default async function Page() {
  if (!getShop().rewards) notFound();
  const coupons = await getPublicCoupons();
  return <div className="space-y-4"><PageTitle title="Coupon center" sub="Collect as many as you like. Your cart picks the one that saves you the most." />
    {coupons.length ? <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 lg:gap-3">{coupons.map((c) => <CouponCard key={c.code} coupon={c} />)}</ul> : <EmptyState icon={<TicketPercent />} title="No coupons right now" body="New ones drop often. The flash sale is still on." cta="See flash deals" href="/shop?flash=1" />}
    <GameStrip /></div>;
}
