import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ShopShell } from "@/components/layout/shop-shell";
import { getShop } from "@/lib/shop";

/** Always fresh, so a change in the admin shows on the next page view. */
export const dynamic = "force-dynamic";
export function generateMetadata(): Metadata {
  return getShop().live ? {} : { robots: { index: false } };
}
export default function ShopLayout({ children }: { children: ReactNode }) {
  return <ShopShell>{children}</ShopShell>;
}
