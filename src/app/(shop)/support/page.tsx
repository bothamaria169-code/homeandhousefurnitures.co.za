import type { Metadata } from "next";
import Link from "next/link";
import { SupportForm } from "@/components/account/support-form";
import { Accordion } from "@/components/ui/accordion";
import { Card, PageTitle } from "@/components/ui/misc";
import { getShop } from "@/lib/shop";
import type { ShopInfo } from "@/lib/shop-types";
import { money, whatsappLink } from "@/lib/utils";
export const metadata: Metadata = { title: "Help and support", description: "Answers on delivery, returns, coupons and orders, or send us a message." };
const faqsFor = ({ rules: s, rewards, deliveryAreas, collection }: ShopInfo) => [
  { title: "Where is my order?", content: <p>Use the <Link href="/track" className="underline">tracking page</Link> with your order number and email, or open Orders in your account.</p> },
  { title: "Can I get a quote?", content: <p>Yes. Use the <Link href="/quote" className="underline">quote form</Link> for home, office or industrial furniture and our team will reply with a price.</p> },
  { title: "Can I collect my order?", content: <p>Yes, for free. Choose &quot;I&apos;ll collect&quot; when you order and we&apos;ll contact you when it&apos;s ready.{collection && ` Collect from: ${collection}.`}</p> },
  { title: "How much is delivery?", content: <p>Standard delivery is {money(s.standardFee)}{s.freeThreshold !== null && `, and free on orders over ${money(s.freeThreshold)}`}. It takes {s.standardDays.join(" to ")} days.{s.expressFee !== null && ` Express is ${money(s.expressFee)} and takes ${s.expressDays.join(" to ")} days.`}{deliveryAreas && ` We deliver to: ${deliveryAreas}.`}</p> },
  { title: "Can I return something?", content: <p>See our <Link href="/returns" className="underline">returns policy</Link> for how it works.</p> },
  ...(rewards ? [
  { title: "Why didn't my coupon work?", content: <p>Most coupons have a minimum spend and an end date, and each can be used once. Your cart shows how much more you need to spend.</p> },
  { title: "Can I combine coupons?", content: <p>One coupon per order. It does stack with sale prices and bundle discounts, and we pick your best one automatically.</p> },
  { title: "What happens when a flash sale ends?", content: <p>The price goes back up when the timer hits zero. If that happens while you&apos;re checking out, we show you the new total before you pay.</p> },
  ] : []),
  { title: "Something arrived damaged", content: <p>Sorry about that! Send us a photo with the form and we&apos;ll sort it out.</p> },
];
export default function Page() {
  const shop = getShop();
  return (
    <>
      <PageTitle title="How can we help?" />
      {shop.phone && <Card className="mb-3 flex flex-wrap gap-x-6 gap-y-1 font-semibold"><a href={`tel:${shop.phone.replace(/[^\d+]/g, "")}`} className="flex min-h-10 items-center underline">Call {shop.phone}</a>{shop.whatsapp && <a href={whatsappLink(shop.whatsapp)} target="_blank" rel="noopener noreferrer" className="flex min-h-10 items-center underline">WhatsApp {shop.whatsapp}</a>}<a href={`mailto:${shop.email}`} className="flex min-h-10 items-center underline">{shop.email}</a></Card>}
      <div className="grid gap-3 lg:grid-cols-2 lg:gap-6"><Card className="py-1"><h2 className="pt-3 text-lg">Quick answers</h2><Accordion items={faqsFor(shop)} /></Card><SupportForm /></div>
    </>
  );
}
