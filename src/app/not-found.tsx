import type { Metadata } from "next";
import { NotFoundPage } from "@/components/layout/not-found-page";
import { ShopShell } from "@/components/layout/shop-shell";
export const metadata: Metadata = { title: "Page not found" };
export const dynamic = "force-dynamic";
export default function NotFound() { return <ShopShell><NotFoundPage /></ShopShell>; }
