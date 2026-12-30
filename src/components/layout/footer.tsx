import { Headset, RotateCcw, Store, Truck } from "lucide-react";
import Link from "next/link";
import { getShop } from "@/lib/shop";
import { site } from "@/lib/site";
import { money, whatsappLink } from "@/lib/utils";

export function TrustStrip() {
  const { rules } = getShop();
  const items = [
    rules.freeThreshold !== null
      ? { icon: Truck, title: "Free delivery", body: `On orders ${money(rules.freeThreshold)}+` }
      : { icon: Truck, title: "We deliver", body: `From ${money(rules.standardFee)}` },
    { icon: Store, title: "Or collect it", body: "Free, just tell us when you order" },
    { icon: RotateCcw, title: "Returns", body: "See our returns policy" },
    { icon: Headset, title: "Need help?", body: "Send us a message" },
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

const groupsFor = (rewards: boolean): { title: string; links: [string, string][] }[] => [
  { title: "Shop", links: [["All furniture", "/shop"], ...(rewards ? [["Flash sale", "/shop?flash=1"] as [string, string]] : []), ["New in", "/shop?sort=new"], ["Biggest discounts", "/shop?sort=discount"], ["Under R1,000", "/shop?max=1000"]] },
  { title: rewards ? "Rewards" : "Saved", links: [...(rewards ? [["Coupon center", "/coupons"], ["Invite friends", "/referral"]] as [string, string][] : []), ["Wishlist", "/wishlist"], ["Recently viewed", "/recently-viewed"]] },
  { title: "Help", links: [["Get a quote", "/quote"], ["Track an order", "/track"], ["Contact support", "/support"], ["Returns", "/returns"], ["Your account", "/account"]] },
  { title: "Company", links: [["About us", "/about"], ["Terms", "/terms"], ["Privacy", "/privacy"]] },
];
export function Footer() {
  const shop = getShop();
  return (
    <footer className="mt-10 bg-ink pb-24 pt-8 text-white lg:pb-8">
      <div className="container">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {groupsFor(shop.rewards).map((g) => (
            <nav key={g.title} aria-label={g.title}>
              <h2 className="mb-1 text-sm">{g.title}</h2>
              <ul>{g.links.map(([label, href]) => <li key={href}><Link href={href} className="flex min-h-10 items-center text-[13px] text-white/80 hover:text-white hover:underline">{label}</Link></li>)}</ul>
            </nav>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-5 text-xs">
          {site.socials.length > 0 && <ul className="flex flex-wrap gap-x-4">{site.socials.map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noopener noreferrer" className="flex min-h-10 items-center hover:underline">{s.label}</a></li>)}</ul>}
        </div>
        {shop.phone && (
          <address className="mt-5 flex flex-wrap gap-x-5 text-[13px] not-italic">
            <a href={`tel:${shop.phone.replace(/[^\d+]/g, "")}`} className="flex min-h-10 items-center hover:underline">Call {shop.phone}</a>
            {shop.whatsapp && <a href={whatsappLink(shop.whatsapp)} target="_blank" rel="noopener noreferrer" className="flex min-h-10 items-center hover:underline">WhatsApp {shop.whatsapp}</a>}
            <a href={`mailto:${shop.email}`} className="flex min-h-10 items-center hover:underline">{shop.email}</a>
            {shop.collection && <span className="flex min-h-10 items-center">Collection: {shop.collection}</span>}
          </address>
        )}
        <p className="mt-4 text-xs text-white/70">© {new Date().getFullYear()} {site.name}. {site.tagline}</p>
      </div>
    </footer>
  );
}
