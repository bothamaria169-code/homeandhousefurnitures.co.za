"use client";
import { createContext, useContext, type ReactNode } from "react";
import type { BrowserShop } from "@/lib/shop-types";

const Ctx = createContext<BrowserShop | null>(null);
export const ShopProvider = ({ shop, children }: { shop: BrowserShop; children: ReactNode }) => <Ctx.Provider value={shop}>{children}</Ctx.Provider>;
/** Contact details, delivery charges and what is switched on, as set in the admin. */
export function useShop(): BrowserShop {
  const shop = useContext(Ctx);
  if (!shop) throw new Error("useShop needs a ShopProvider");
  return shop;
}
