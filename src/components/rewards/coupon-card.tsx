"use client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Coupon } from "@/lib/types";
import { money, shortDate } from "@/lib/utils";
import { useHydrated } from "@/store/hooks";
import { useUser } from "@/store/user";

const face = (c: Coupon) => (c.type === "shipping" ? "FREE" : c.type === "percent" ? `${c.value}%` : `R${c.value}`);

export function CouponCard({ coupon: c }: { coupon: Coupon }) {
  const ready = useHydrated();
  const { coupons, usedCodes, collect } = useUser();
  const used = ready && usedCodes.includes(c.code);
  const have = ready && coupons.some((x) => x.code === c.code);
  return (
    <li className="flex overflow-hidden rounded-xl bg-white">
      <div className="grid w-24 shrink-0 place-items-center border-r-2 border-dashed border-surface bg-primary p-2 text-center text-ink">
        <p><span className="price block text-2xl">{face(c)}</span><span className="text-2xs font-bold">{c.type === "shipping" ? "SHIPPING" : "OFF"}</span></p>
      </div>
      <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2 p-3">
        <div className="min-w-0">
          <p className="font-bold">{c.label}</p>
          <p className="text-xs text-ink-muted">{c.min_spend > 0 ? `Spend ${money(c.min_spend)}+` : "No minimum spend"} · until {shortDate(c.expires_at)}</p>
          <p className="mt-0.5 text-2xs font-semibold tracking-wide text-ink-muted">{c.code}</p>
        </div>
        <Button size="sm" variant={have || used ? "outline" : "primary"} disabled={have || used} aria-label={`${used ? "Used" : have ? "Collected" : "Collect"} ${c.code}`}
          onClick={() => { collect(c); toast.success("Coupon collected. We'll use your best one automatically."); }}>
          {used ? "Used" : have ? "Collected" : "Collect"}
        </Button>
      </div>
    </li>
  );
}
