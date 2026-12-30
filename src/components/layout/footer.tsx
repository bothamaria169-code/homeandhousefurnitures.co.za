import { Headset, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import Link from "next/link";
import { shippingRules, site } from "@/lib/site";
import { money } from "@/lib/utils";

export function TrustStrip() {
  const items = [
    { icon: Truck, title: "Free shipping", body: `On orders ${money(shippingRules.freeThreshold)}+` },
    { icon: ShieldCheck, title: "Buyer protection", body: "Refund if it's not right" },
    { icon: RotateCcw, title: "Free returns", body: "Within 30 days" },
    { icon: Headset, title: "24/7 support", body: "Real people, any time" },
  ];
  return (
    <ul className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-3">
      {items.map(({ icon: Icon, title, body }) => (
        <li key={title} className="flex items-center gap-3 rounded-xl bg-white p-3">
          <Icon className="shrink-0 text-success" size={24} aria-hidden />
          <div><p className="text-xs font-bold lg:text-sm">{title}</p><p className="text-2xs text-ink-muted lg:text-xs">{body}</p></div>
        </li>
      ))}
    </ul>
  );
}

const groups: { title: string; links: [string, string][] }[] = [
  { title: "Deals", links: [["Flash sale", "/shop?flash=1"], ["Best sellers", "/shop?best=1"], ["Biggest discounts", "/shop?sort=discount"], ["Under R1,000", "/shop?max=1000"]] },
  { title: "Rewards", links: [["Coupon center", "/coupons"], ["Invite friends", "/referral"], ["Wishlist", "/wishlist"], ["Recently viewed", "/recently-viewed"]] },
  { title: "Help", links: [["Track an order", "/track"], ["Contact support", "/support"], ["Returns", "/returns"], ["Your account", "/account"]] },
  { title: "Company", links: [["About us", "/about"], ["Terms", "/terms"], ["Privacy", "/privacy"]] },
];
export function Footer() {
  return (
    <footer className="mt-10 bg-ink pb-24 pt-8 text-white lg:pb-8">
      <div className="container">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {groups.map((g) => (
            <nav key={g.title} aria-label={g.title}>
              <h2 className="mb-1 text-sm">{g.title}</h2>
              <ul>{g.links.map(([label, href]) => <li key={href}><Link href={href} className="flex min-h-10 items-center text-[13px] text-white/80 hover:text-white hover:underline">{label}</Link></li>)}</ul>
            </nav>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-5 text-xs">
          <ul className="flex flex-wrap gap-x-4">{site.socials.map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noopener noreferrer" className="flex min-h-10 items-center hover:underline">{s.label}</a></li>)}</ul>
          <ul className="flex flex-wrap gap-1.5" aria-label="Accepted payments">{["Visa", "Mastercard", "Amex", "Apple Pay", "Google Pay"].map((p) => <li key={p} className="rounded bg-white px-2 py-1 text-2xs font-bold text-ink">{p}</li>)}</ul>
        </div>
        <p className="mt-4 text-xs text-white/70">© {new Date().getFullYear()} {site.name}. {site.tagline}</p>
      </div>
    </footer>
  );
}
