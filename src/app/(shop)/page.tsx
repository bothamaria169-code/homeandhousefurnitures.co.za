import { CategoryGrid, GameStrip, QuoteBanner } from "@/components/home/sections";
import { HeroCarousel, type Slide } from "@/components/home/hero-carousel";
import { TrustStrip } from "@/components/layout/footer";
import { Countdown } from "@/components/product/bits";
import { ProductGrid } from "@/components/product/product-grid";
import { ProductRail, SectionHead } from "@/components/product/product-rail";
import { RecentRail } from "@/components/product/products-by-id";
import { categorySlug } from "@/data/categories";
import { getAllProducts, queryProducts } from "@/lib/catalog";
import type { CategorySlug, Product } from "@/lib/types";
import { compact } from "@/lib/utils";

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
  // Every percentage below is calculated from live prices, and a slide only shows when there is something behind it.
  const sale = (slug: string, plain: string, deal: (pct: number) => string) => { const m = max(inCat(slug)); return m > 0 ? deal(m) : plain; };
  const catSlide = (slug: CategorySlug, title: string, sub: string, cta: string, bg: string, endsAt: string | null = null): Slide[] =>
    inCat(slug).length ? [{ title, sub, cta, href: `/shop?category=${slug}`, image: pic(slug), category: slug, bg, endsAt }] : [];
  const cheap = pairs.items[0];
  const slides: Slide[] = [
    ...catSlide("sofas", sale("sofas", "Sofas you'll sink into", (n) => `Sofas up to ${n}% off`), "Delivered to you, or collect it yourself.", "Shop sofas", "bg-primary", sofaSale),
    ...catSlide("industrial", sale("industrial", "Built for hard work", (n) => `Industrial, up to ${n}% off`), "Furniture for workshops, warehouses and sites.", "Shop industrial", "bg-accent"),
    ...catSlide("office", sale("office", "Work in comfort", (n) => `Office furniture, up to ${n}% off`), "Desks, chairs and clever extras.", "Shop office", "bg-accent"),
    ...catSlide("beds", sale("beds", "Sleep better", (n) => `Sleep better, save up to ${n}%`), "Find the right bed for your room.", "Shop beds", "bg-[#FFB37A]"),
    ...(cheap ? [{ title: "Little finds under R1,000", sub: "Small pieces that change a room.", cta: "Shop under R1,000", href: "/shop?max=1000", image: cheap.images[0] ?? "", category: categorySlug(cheap.category_id), bg: "bg-[#FFE3CF]", endsAt: null }] : []),
  ];
  const first = all[0];
  if (!slides.length && first) slides.push({ title: "Furniture for home and work", sub: "Delivered to you, or collect it yourself.", cta: "See everything", href: "/shop", image: first.images[0] ?? "", category: categorySlug(first.category_id), bg: "bg-primary", endsAt: null });

  return (
    <div className="space-y-5 pt-3 lg:space-y-7">
      <div><h1 className="sr-only">Home, office and industrial furniture</h1><HeroCarousel slides={slides} /></div>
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
