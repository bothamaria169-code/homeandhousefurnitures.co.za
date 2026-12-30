import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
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
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#FF6A00", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" className={`${inter.variable} ${poppins.variable}`}><body>{children}</body></html>;
}
