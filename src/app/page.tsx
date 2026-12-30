import { CategoryGrid, GameStrip, QuoteBanner } from "@/components/home/sections";
import { HeroCarousel, type Slide } from "@/components/home/hero-carousel";
import { TrustStrip } from "@/components/layout/footer";
import { Countdown } from "@/components/product/bits";
import { ProductGrid } from "@/components/product/product-grid";
import { ProductRail, SectionHead } from "@/components/product/product-rail";
import { RecentRail } from "@/components/product/products-by-id";
import { categorySlug } from "@/data/categories";
import { getAllProducts, queryProducts } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { compact } from "@/lib/utils";

export const revalidate = 60;

export default async function HomePage() {
  const [all, flash, best, pairs] = await Promise.all([
    getAllProducts(),
    queryProducts({ flash: true, sort: "discount", limit: 16 }),
    queryProducts({ sort: "best", limit: 12 }),
    queryProducts({ max: 1000, sort: "sold", limit: 12 }),
  ]);
  const ending = flash.items.map((p) => p.flash_ends_at).filter((d): d is string => Boolean(d)).sort();
  const sold = all.reduce((s, p) => s + p.sold_count, 0);
  const max = (items: Product[]) => Math.max(0, ...items.map((p) => p.discount_pct));
  const inCat = (slug: string) => all.filter((p) => categorySlug(p.category_id) === slug);
  const pic = (slug: string) => inCat(slug)[0]?.images[0] ?? "";
  const sofaSale = inCat("sofas").map((p) => p.flash_ends_at).filter((d): d is string => Boolean(d)).sort()[0] ?? null;
  // Every percentage below is calculated from live prices.
  const slides: Slide[] = [
    { title: `Sofas up to ${max(inCat("sofas"))}% off`, sub: "Big comfort, tiny prices. Free shipping.", cta: "Shop sofas", href: "/shop?category=sofas", image: pic("sofas"), category: "sofas", bg: "bg-primary", endsAt: sofaSale },
    { title: `Work from home, up to ${max(inCat("office"))}% off`, sub: "Desks, chairs and clever extras.", cta: "Upgrade my desk", href: "/shop?category=office", image: pic("office"), category: "office", bg: "bg-accent", endsAt: null },
    { title: `Sleep better, save up to ${max(inCat("beds"))}%`, sub: "Frames from twin to king.", cta: "Shop beds", href: "/shop?category=beds", image: pic("beds"), category: "beds", bg: "bg-[#FFB37A]", endsAt: null },
    { title: "Little finds under R1,000", sub: "Lamps, prints and vases that change a room.", cta: "Shop under R1,000", href: "/shop?max=1000", image: pic("lighting"), category: "lighting", bg: "bg-[#FFE3CF]", endsAt: null },
  ];

  return (
    <div className="space-y-5 pt-3 lg:space-y-7">
      <div><h1 className="sr-only">Furniture deals, up to {max(all)}% off</h1><HeroCarousel slides={slides} /></div>
      <CategoryGrid />
      <QuoteBanner />
      <ProductRail title="⚡ Flash Sale" products={flash.items} href="/shop?flash=1" flash>
        {ending[0] && <span className="flex items-center gap-1.5 text-xs font-semibold">Next ends in <Countdown endsAt={ending[0]} boxed /></span>}
      </ProductRail>
      <GameStrip />
      <TrustStrip />
      <ProductRail title="Under R1,000" products={pairs.items} href="/shop?max=1000" />
      <RecentRail />
      <section aria-label="More to explore">
        <SectionHead title="More to explore" href="/shop">{sold > 0 && <span className="text-xs text-ink-muted">{compact(sold)}+ items sold</span>}</SectionHead>
        <ProductGrid initial={best} query="sort=best&limit=12" />
      </section>
    </div>
  );
}
