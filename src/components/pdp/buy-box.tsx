"use client";
import { Store, ShoppingCart, Truck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Countdown, Price, Rating, StockBar } from "@/components/product/bits";
import { useAddToCart } from "@/components/product/use-add-to-cart";
import { WishlistButton } from "@/components/product/wishlist-button";
import { Button } from "@/components/ui/button";
import { QtyStepper } from "@/components/ui/misc";
import { useShop } from "@/components/shop-context";
import { MAX_QTY } from "@/lib/site";
import type { Coupon, Product, Variant } from "@/lib/types";
import { cn, deliveryWindow, money } from "@/lib/utils";
import { defaultVariant, swatches } from "@/lib/variants";
import { useCart } from "@/store/cart";
import { useHydrated } from "@/store/hooks";
import { useUser } from "@/store/user";

type Axis = "color" | "size" | "material";
const axes: { key: Axis; label: string }[] = [{ key: "color", label: "Colour" }, { key: "size", label: "Size" }, { key: "material", label: "Material" }];

export function BuyBox({ product: p, coupon }: { product: Product; coupon: Coupon | null }) {
  const { rules, checkout } = useShop();
  const router = useRouter();
  const ready = useHydrated();
  const addToCart = useAddToCart();
  const collect = useUser((s) => s.collect);
  const hasCoupon = useUser((s) => s.coupons.some((c) => c.code === coupon?.code) || s.usedCodes.includes(coupon?.code ?? "")) && ready;
  const [picked, setPicked] = useState<Variant | undefined>(() => defaultVariant(p));
  const [qty, setQty] = useState(1);

  const options = useMemo(() => axes.map((a) => ({ ...a, values: Array.from(new Set(p.variants.map((v) => v[a.key]).filter((x): x is string => x !== null))) })).filter((a) => a.values.length > 0), [p]);
  const find = (axis: Axis, value: string) => p.variants.find((v) => axes.every(({ key }) => v[key] === (key === axis ? value : picked?.[key] ?? null)));

  const stock = picked?.stock ?? 0;
  const delta = picked?.price_delta ?? 0;
  const sale = p.sale_price + delta;
  const base = p.base_price + delta;
  const max = Math.min(stock, MAX_QTY);
  const choose = (v: Variant | undefined) => { if (v) { setPicked(v); setQty((q) => Math.max(1, Math.min(q, v.stock, MAX_QTY))); } };
  const buyNow = () => {
    // Already in the cart? Go straight to checkout instead of adding a second one.
    const inCart = useCart.getState().lines.filter((l) => l.variantId === picked?.id).reduce((s, l) => s + l.qty, 0);
    if (inCart < qty && !addToCart(p, picked, qty - inCart)) return;
    toast.dismiss();
    router.push(checkout === "closed" ? "/quote?cart=1" : "/checkout");
  };
  const days = rules.standardDays;
  const buyLabel = checkout === "closed" ? "Ask to buy" : "Buy now";

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-start justify-between gap-2"><h1 className="text-xl lg:text-3xl">{p.name}</h1><WishlistButton id={p.id} name={p.name} className="-mr-2 shrink-0 [&>span]:h-10 [&>span]:w-10" /></div>
        {p.review_count > 0 && <a href="#reviews" className="mt-1 inline-flex min-h-8 items-center"><Rating value={p.rating} count={p.review_count} sold={p.sold_count} className="text-xs" /></a>}
      </div>

      <div className="overflow-hidden rounded-xl bg-white">
        {p.is_flash_sale && p.flash_ends_at && <div className="flex items-center justify-between bg-danger-dark px-4 py-2 text-sm font-bold text-white"><span>⚡ Flash Sale</span><span className="flex items-center gap-1.5">Ends in <Countdown endsAt={p.flash_ends_at} boxed /></span></div>}
        <div className="space-y-2 p-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1" aria-live="polite">
            <Price sale={sale} base={base} big />
            {base > sale && <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-extrabold">Save {money(base - sale)}</span>}
          </div>
          <StockBar stock={stock} />
        </div>
      </div>

      {coupon && sale >= coupon.min_spend && (
        <div className="flex items-center justify-between gap-3 rounded-xl border-2 border-dashed border-primary bg-primary-soft py-1.5 pl-4 pr-2">
          <p className="text-xs"><b className="text-sm">{coupon.label}</b><br />Spend {money(coupon.min_spend)}+ with {coupon.code}</p>
          <Button size="sm" disabled={hasCoupon} onClick={() => { collect(coupon); toast.success("Coupon saved. We'll apply it in your cart."); }}>{hasCoupon ? "Collected" : "Apply coupon"}</Button>
        </div>
      )}

      {options.map(({ key, label, values }) => (
        <fieldset key={key}>
          <legend className="mb-1.5 text-xs font-bold">{label}: <span className="font-normal">{picked?.[key]}</span></legend>
          <div className="flex flex-wrap gap-2">
            {values.map((value) => {
              const v = find(key, value);
              const on = picked?.[key] === value;
              const out = !v || v.stock === 0;
              const diff = (v?.price_delta ?? 0) - delta;
              return (
                <button key={value} type="button" aria-pressed={on} disabled={!v} onClick={() => choose(v)}
                  className={cn("flex min-h-11 items-center gap-2 rounded-lg border-2 bg-white px-3 text-xs font-semibold", on ? "border-primary bg-primary-soft" : "border-line hover:border-ink", out && "text-ink-muted line-through decoration-1")}>
                  {key === "color" && swatches[value] && <span aria-hidden className="h-5 w-5 rounded-full border border-black/20" style={{ background: swatches[value] }} />}
                  {value}{out && <span className="sr-only">, sold out</span>}
                  {diff !== 0 && !out && <span className="font-normal text-ink-muted">{diff > 0 ? "+" : "−"}{money(Math.abs(diff))}</span>}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      <div className="flex items-center gap-3"><span className="text-xs font-bold">Quantity</span><QtyStepper value={qty} max={Math.max(1, max)} onChange={setQty} label={p.name} /></div>
      <div className="hidden gap-2 lg:flex">
        <Button size="lg" variant="outline" className="flex-1 border-2 border-ink" disabled={!stock} onClick={() => addToCart(p, picked, qty)}><ShoppingCart size={18} aria-hidden />{stock ? "Add to cart" : "Sold out"}</Button>
        <Button size="lg" className="flex-1" disabled={!stock} onClick={buyNow}>{buyLabel}</Button>
      </div>

      <Link href={`/quote?item=${encodeURIComponent(p.name)}`} className="flex min-h-11 items-center justify-center rounded-full border border-line bg-white px-4 text-sm font-semibold hover:border-ink">Buying a few, or need it custom? Get a quote</Link>
      <div className="space-y-3 rounded-xl bg-white p-4 text-sm">
        <p className="flex gap-3"><Truck size={20} className="shrink-0 text-success" aria-hidden /><span><b>{p.free_shipping || (rules.freeThreshold !== null && sale >= rules.freeThreshold) ? "Free delivery" : rules.freeThreshold !== null ? `Free delivery on orders ${money(rules.freeThreshold)}+` : `Delivery ${money(rules.standardFee)}`}</b><br /><span className="text-ink-muted" suppressHydrationWarning>Arrives {deliveryWindow(new Date(), days)}</span></span></p>
        <p className="flex gap-3"><Store size={20} className="shrink-0 text-success" aria-hidden /><span><b>Or collect it yourself</b><br /><span className="text-ink-muted">Free. Just tell us when you order.</span></span></p>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-line bg-white p-2 pb-[max(.5rem,env(safe-area-inset-bottom))] lg:hidden">
        <div className="min-w-0 pl-1"><p className="price text-lg leading-tight text-danger-dark">{money(sale * qty)}</p>{base > sale && <s className="text-2xs text-ink-muted">{money(base * qty)}</s>}</div>
        <Button variant="outline" className="h-12 flex-1 px-2" disabled={!stock} onClick={() => addToCart(p, picked, qty)}>{stock ? "Add to cart" : "Sold out"}</Button>
        <Button className="h-12 flex-1 px-2" disabled={!stock} onClick={buyNow}>{buyLabel}</Button>
      </div>
    </div>
  );
}
