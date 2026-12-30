import type { ReactNode } from "react";
import { categories } from "@/data/categories";
import { getAllProducts, queryProducts } from "@/lib/catalog";
import { getShop } from "@/lib/shop";
import { AnnouncementBar, AppBanner } from "./announcement-bar";
import { Footer } from "./footer";
import { Header, MobileNav } from "./header";
import { Providers } from "./providers";

/** Header, footer and overlays around every shop page. The admin does not use it. */
export async function ShopShell({ children }: { children: ReactNode }) {
  const shop = getShop();
  const used = new Set((await getAllProducts()).map((p) => p.category_id));
  const flash = await queryProducts({ flash: true, limit: 48 });
  const soonest = flash.items.map((p) => p.flash_ends_at).filter((d): d is string => Boolean(d)).sort()[0] ?? null;
  return (
    <>
      <a href="#main" className="sr-only z-[60] rounded bg-ink px-4 py-3 font-bold text-white focus:not-sr-only focus:fixed focus:left-2 focus:top-2">Skip to content</a>
      <Providers shop={{ ...shop, categories: categories.filter((c) => used.has(c.id)) }}>
        {!shop.live && <p className="bg-accent px-3 py-2 text-center text-xs font-semibold">Preview: these are sample products and prices. Nothing is on sale yet.</p>}
        <AppBanner />
        <AnnouncementBar flashEndsAt={soonest} />
        <Header />
        <main id="main" className="container min-h-[60vh]">{children}</main>
        <Footer />
        <MobileNav />
      </Providers>
    </>
  );
}
