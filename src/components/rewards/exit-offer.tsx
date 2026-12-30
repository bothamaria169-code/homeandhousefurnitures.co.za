"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { lookupCoupon } from "@/lib/api";
import { WELCOME_CODE } from "@/lib/site";
import { money, shortDate } from "@/lib/utils";
import type { Coupon } from "@/lib/types";
import { useCart } from "@/store/cart";
import { useUi } from "@/store/ui";
import { useUser } from "@/store/user";

const KEY = "homeandhouse-exit-offer";
const quiet = ["/checkout", "/cart", "/login", "/account"];

/** One offer per session: when the mouse leaves the window, or after 60s on touch screens. */
export default function ExitOffer() {
  const path = usePathname();
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const collect = useUser((s) => s.collect);
  const choose = useCart((s) => s.setCoupon);

  useEffect(() => {
    if (quiet.some((p) => path.startsWith(p)) || sessionStorage.getItem(KEY)) return;
    if (useUser.getState().usedCodes.includes(WELCOME_CODE)) return;
    const show = () => {
      if (sessionStorage.getItem(KEY) || useUi.getState().panel) return;
      sessionStorage.setItem(KEY, "1");
      // No coupon, no popup: never advertise an offer that has expired.
      lookupCoupon(WELCOME_CODE).then(setCoupon).catch(() => undefined);
    };
    const onLeave = (e: MouseEvent) => { if (e.clientY <= 0 && !e.relatedTarget) show(); };
    document.addEventListener("mouseout", onLeave);
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const timer = touch ? window.setTimeout(show, 60_000) : undefined;
    return () => { document.removeEventListener("mouseout", onLeave); window.clearTimeout(timer); };
  }, [path]);

  if (!coupon) return null;
  return (
    <Modal open onClose={() => setCoupon(null)} title={`Wait! Take ${coupon.label}`} description={`Good on orders over ${money(coupon.min_spend)} until ${shortDate(coupon.expires_at)}.`}>
      <p className="my-4 rounded-xl border-2 border-dashed border-primary bg-primary-soft py-5 text-center font-display text-3xl font-extrabold text-primary-dark">{coupon.code}</p>
      <Button size="lg" className="w-full" onClick={() => { collect(coupon); choose({ mode: "auto" }); setCoupon(null); toast.success("Coupon saved. We'll apply it in your cart."); }}>Save my coupon</Button>
      <Button variant="ghost" className="mt-1 w-full" onClick={() => setCoupon(null)}>No thanks</Button>
    </Modal>
  );
}
