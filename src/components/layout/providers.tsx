"use client";
import { domAnimation, LazyMotion, MotionConfig } from "framer-motion";
import dynamic from "next/dynamic";
import { useEffect, useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import { getJson } from "@/lib/api";
import { ShopProvider } from "@/components/shop-context";
import type { BrowserShop } from "@/lib/shop-types";
import { WELCOME_CODE } from "@/lib/site";
import type { Coupon } from "@/lib/types";
import { useUi } from "@/store/ui";
import { useUser } from "@/store/user";

// Overlays load on first use, which keeps the first page light on phones.
const CartDrawer = dynamic(() => import("@/components/cart/cart-drawer"), { ssr: false });
const CheckInModal = dynamic(() => import("@/components/rewards/check-in"), { ssr: false });
const SpinWheelModal = dynamic(() => import("@/components/rewards/spin-wheel"), { ssr: false });
const ExitOffer = dynamic(() => import("@/components/rewards/exit-offer"), { ssr: false });

/** Refreshes saved coupons and gives first-time visitors the welcome coupon. */
function CouponSync() {
  useEffect(() => {
    getJson<{ coupons: Coupon[] }>("/api/coupons").then(({ coupons }) => {
      const s = useUser.getState();
      s.syncCoupons(coupons);
      const welcome = coupons.find((c) => c.code === WELCOME_CODE);
      if (welcome && !s.usedCodes.includes(WELCOME_CODE) && !s.coupons.some((c) => c.code === WELCOME_CODE)) s.collect(welcome);
    }).catch(() => undefined); // Saved coupons still work; checkout re-checks them.
  }, []);
  return null;
}

export function Providers({ shop, children }: { shop: BrowserShop; children: ReactNode }) {
  const panel = useUi((s) => s.panel);
  const [idle, setIdle] = useState(false);
  const [used, setUsed] = useState<Set<string>>(new Set());
  useEffect(() => { if (panel) setUsed((s) => (s.has(panel) ? s : new Set(s).add(panel))); }, [panel]);
  useEffect(() => { const t = window.setTimeout(() => setIdle(true), 3000); return () => window.clearTimeout(t); }, []);
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user"><ShopProvider shop={shop}>
        {children}
        {used.has("cart") && <CartDrawer />}
        {used.has("checkin") && <CheckInModal />}
        {used.has("wheel") && <SpinWheelModal />}
        {idle && shop.rewards && <><CouponSync /><ExitOffer /></>}
        <Toaster position="top-center" richColors duration={3000} toastOptions={{ style: { fontFamily: "inherit" } }} />
      </ShopProvider></MotionConfig>
    </LazyMotion>
  );
}
