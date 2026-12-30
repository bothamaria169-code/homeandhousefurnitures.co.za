import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyBox } from "@/components/pdp/buy-box";
import { Bundle } from "@/components/pdp/bundle";
import { Gallery } from "@/components/pdp/gallery";
import { Reviews } from "@/components/pdp/reviews";
import { ProductRail } from "@/components/product/product-rail";
import { RecentRail, TrackView } from "@/components/product/products-by-id";
import { Accordion } from "@/components/ui/accordion";
import { categories, categorySlug } from "@/data/categories";
import { getBundle, getProduct, getPublicCoupons, getRelated, getReviews } from "@/lib/catalog";
import { hasSupabase } from "@/lib/env";
import { getShop } from "@/lib/shop";
import { site, WELCOME_CODE } from "@/lib/site";
import { money } from "@/lib/utils";

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct(params.slug);
  if (!p) notFound(); // Called here, before streaming starts, so the response is a real 404.
  const title = p.discount_pct > 0 ? `${p.name}, ${p.discount_pct}% off` : p.name;
  return { title, description: p.description, alternates: { canonical: `/product/${p.slug}` }, openGraph: { title, description: p.description, images: p.images[0] ? [`${p.images[0]}?w=1200&h=630&fit=crop`] : [] } };
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct(params.slug);
  if (!p) notFound();
  const [bundle, related, reviews, coupons] = await Promise.all([getBundle(p), getRelated(p), getReviews(p), getPublicCoupons()]);
  const { rules, deliveryAreas } = getShop();
  const slug = categorySlug(p.category_id);
  const category = categories.find((c) => c.slug === slug);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description, image: p.images.map((u) => new URL(u, site.url).href), sku: p.id,
    offers: { "@type": "Offer", price: p.sale_price, priceCurrency: "ZAR", url: `${site.url}/product/${p.slug}`, availability: `https://schema.org/${p.stock > 0 ? "InStock" : "OutOfStock"}` },
    ...(hasSupabase && p.review_count > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.review_count } } : {}),
  };
  return (
    <div className="space-y-5 pb-20 lg:space-y-7 lg:pb-0">
      <div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <TrackView id={p.id} />
        <nav aria-label="Breadcrumb" className="hidden pb-3 pt-4 text-xs text-ink-muted lg:block"><Link href="/" className="hover:underline">Home</Link> / <Link href={`/shop?category=${slug}`} className="hover:underline">{category?.name}</Link> / <span aria-current="page">{p.name}</span></nav>
        <div className="grid gap-4 lg:grid-cols-2 lg:gap-8">
          <Gallery images={p.images} name={p.name} category={slug} discount={p.discount_pct} />
          <BuyBox key={p.id} product={p} coupon={coupons.find((c) => c.code === WELCOME_CODE) ?? null} />
        </div>
      </div>
      <Bundle items={bundle} />
      <section aria-label="Product details" className="rounded-xl bg-white px-4 py-1">
        <Accordion defaultOpen="Description" items={[
          { title: "Description", content: <p className="whitespace-pre-line">{p.description}</p> },
          ...(Object.keys(p.specs).length ? [{ title: "Specs", content: <dl className="grid max-w-lg grid-cols-[auto_1fr] gap-x-6 gap-y-1.5">{Object.entries(p.specs).map(([k, v]) => <div key={k} className="contents"><dt className="font-semibold text-ink">{k}</dt><dd>{v}</dd></div>)}</dl> }] : []),
          ...(p.dimensions ? [{ title: "Dimensions", content: <p>{p.dimensions}</p> }] : []),
          ...(p.care ? [{ title: "Care", content: <p>{p.care}</p> }] : []),
          { title: "Delivery and returns", content: <p>Standard delivery takes {rules.standardDays.join(" to ")} days and costs {money(rules.standardFee)}{p.free_shipping ? ", but it's free for this product" : rules.freeThreshold !== null ? `, or nothing on orders over ${money(rules.freeThreshold)}` : ""}.{rules.expressFee !== null && ` Express takes ${rules.expressDays.join(" to ")} days for ${money(rules.expressFee)}.`}{deliveryAreas && ` We deliver to: ${deliveryAreas}.`} You can also collect your order for free. <Link href="/returns" className="underline">Read the returns policy</Link>.</p> },
        ]} />
      </section>
      <Reviews product={p} reviews={reviews} category={slug} />
      <ProductRail title="You may also like" products={related} href={`/shop?category=${slug}`} />
      <RecentRail exclude={p.id} />
    </div>
  );
}
