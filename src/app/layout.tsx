import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { AnnouncementBar, AppBanner } from "@/components/layout/announcement-bar";
import { Footer } from "@/components/layout/footer";
import { Header, MobileNav } from "@/components/layout/header";
import { Providers } from "@/components/layout/providers";
import { queryProducts } from "@/lib/catalog";
import { isPreview } from "@/lib/env";
import { site } from "@/lib/site";
import "./globals.css";

const inter = localFont({ src: "../fonts/inter.woff2", variable: "--font-inter", weight: "100 900", display: "swap" });
const poppins = localFont({
  src: [
    { path: "../fonts/poppins-latin-700-normal.woff2", weight: "700" },
    { path: "../fonts/poppins-latin-800-normal.woff2", weight: "800" },
  ],
  variable: "--font-poppins", display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { type: "website", siteName: site.name, title: `${site.name}: ${site.tagline}`, description: site.description },
  ...(isPreview ? { robots: { index: false } } : {}),
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#FF6A00", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const flash = await queryProducts({ flash: true, limit: 48 });
  const soonest = flash.items.map((p) => p.flash_ends_at).filter((d): d is string => Boolean(d)).sort()[0] ?? null;
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <body>
        <a href="#main" className="sr-only z-[60] rounded bg-ink px-4 py-3 font-bold text-white focus:not-sr-only focus:fixed focus:left-2 focus:top-2">Skip to content</a>
        <Providers>
          {isPreview && <p className="bg-accent px-3 py-2 text-center text-xs font-semibold">Preview: these are sample products and prices. Nothing is on sale yet.</p>}
          <AppBanner />
          <AnnouncementBar flashEndsAt={soonest} />
          <Header />
          <main id="main" className="container min-h-[60vh]">{children}</main>
          <Footer />
          <MobileNav />
        </Providers>
      </body>
    </html>
  );
}
