import type { Metadata } from "next";
import Link from "next/link";
import { SupportForm } from "@/components/account/support-form";
import { Accordion } from "@/components/ui/accordion";
import { Card, PageTitle } from "@/components/ui/misc";
import { shippingRules as s } from "@/lib/site";
import { money } from "@/lib/utils";
export const metadata: Metadata = { title: "Help and support", description: "Answers on delivery, returns, coupons and orders, or send us a message." };
const faqs = [
  { title: "Where is my order?", content: <p>Use the <Link href="/track" className="underline">tracking page</Link> with your order number and email, or open Orders in your account.</p> },
  { title: "Can I get a quote?", content: <p>Yes. Use the <Link href="/quote" className="underline">quote form</Link> for home, office or industrial furniture and our team will reply with a price.</p> },
  { title: "Can I collect my order?", content: <p>Yes, for free. Choose &quot;I&apos;ll collect&quot; at checkout and we&apos;ll contact you when it&apos;s ready.</p> },
  { title: "How much is delivery?", content: <p>Standard delivery is free on orders over {money(s.freeThreshold)}, and {money(s.standardFee)} below that. Express is {money(s.expressFee)} and takes {s.expressDays.join(" to ")} days.</p> },
  { title: "Can I return something?", content: <p>Yes, free within 30 days. See the <Link href="/returns" className="underline">returns policy</Link>.</p> },
  { title: "Why didn't my coupon work?", content: <p>Most coupons have a minimum spend and an end date, and each can be used once. Your cart shows how much more you need to spend.</p> },
  { title: "Can I combine coupons?", content: <p>One coupon per order. It does stack with sale prices and bundle discounts, and we pick your best one automatically.</p> },
  { title: "What happens when a flash sale ends?", content: <p>The price goes back up when the timer hits zero. If that happens while you&apos;re checking out, we show you the new total before you pay.</p> },
  { title: "Something arrived damaged", content: <p>Sorry about that! Send us a photo with the form and we&apos;ll replace it or refund you.</p> },
];
export default function Page() { return <><PageTitle title="How can we help?" /><div className="grid gap-3 lg:grid-cols-2 lg:gap-6"><Card className="py-1"><h2 className="pt-3 text-lg">Quick answers</h2><Accordion items={faqs} /></Card><SupportForm /></div></>; }
