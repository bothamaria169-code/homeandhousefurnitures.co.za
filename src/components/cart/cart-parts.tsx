"use client";
import { m } from "framer-motion";
import { Tag, Trash2, Truck, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { QtyStepper } from "@/components/ui/misc";
import { Price } from "@/components/product/bits";
import { ProductImage } from "@/components/product/product-image";
import { useAddToCart } from "@/components/product/use-add-to-cart";
import { fetchProducts, lookupCoupon } from "@/lib/api";
import { useShop } from "@/components/shop-context";
import { MAX_QTY } from "@/lib/site";
import type { Product } from "@/lib/types";
import { money } from "@/lib/utils";
import { useCart, type CartLine } from "@/store/cart";
import type { CartView } from "@/store/hooks";
import { useUi } from "@/store/ui";
import { useUser } from "@/store/user";

export function CartLineRow({ line }: { line: CartLine }) {
  const { setQty, remove, restore } = useCart();
  const close = useUi((s) => s.close);
  return (
    <li className="flex gap-3 py-3">
      <Link href={`/product/${line.slug}`} onClick={close} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg" tabIndex={-1} aria-hidden>
        <ProductImage src={line.image} alt="" category={line.category} sizes="80px" />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-1">
          <Link href={`/product/${line.slug}`} onClick={close} className="line-clamp-2 text-[13px] font-medium hover:underline">{line.name}</Link>
          <button type="button" aria-label={`Remove ${line.name}`} className="-mr-2 -mt-2 grid h-11 w-11 shrink-0 place-items-center text-ink-muted hover:text-danger-dark"
            onClick={() => { remove(line.key); toast("Removed from your cart", { action: { label: "Undo", onClick: () => restore(line) } }); }}>
            <Trash2 size={16} />
          </button>
        </div>
        <p className="-mt-1 text-2xs text-ink-muted">{line.label}{line.bundle && " · Bundle"}</p>
        {line.stock <= 12 && <p className="text-2xs font-semibold text-danger-dark">Only {line.stock} left</p>}
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <QtyStepper small value={line.qty} max={Math.min(line.stock, MAX_QTY)} onChange={(n) => setQty(line.key, n)} label={line.name} />
          <Price sale={line.unitPrice * line.qty} base={line.basePrice * line.qty} className="justify-end" />
        </div>
      </div>
    </li>
  );
}

export function FreeShippingBar({ view }: { view: CartView }) {
  const { rules } = useShop();
  const { toFreeShipping, subtotal, freeStandard: done } = view.totals;
  if (rules.freeThreshold === null) return null;
  const width = done ? 100 : Math.min(98, (subtotal / rules.freeThreshold) * 100);
  return (
    <div className={`rounded-lg p-3 text-xs ${done ? "bg-success-soft text-success" : "bg-accent-soft"}`} role="status">
      <p className="flex items-center gap-1.5 font-semibold"><Truck size={15} aria-hidden />
        {done ? "You've unlocked FREE standard shipping!" : <span>Add <b>{money(toFreeShipping)}</b> more for FREE shipping</span>}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white" aria-hidden>
        <m.div className={`h-full rounded-full ${done ? "bg-success" : "bg-primary"}`} initial={false} animate={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

export function PromoCode({ view }: { view: CartView }) {
  const { rewards } = useShop();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const setCoupon = useCart((s) => s.setCoupon);
  const collect = useUser((s) => s.collect);
  const choice = useCart((s) => s.coupon);

  const apply = async (e: FormEvent) => {
    e.preventDefault();
    const clean = code.trim().toUpperCase();
    if (!clean) return setError("Enter a code first.");
    if (useUser.getState().usedCodes.includes(clean)) return setError("You've already used this coupon.");
    setBusy(true);
    setError(null);
    try {
      const c = await lookupCoupon(clean);
      collect(c);
      setCoupon({ mode: "manual", code: c.code });
      setCode("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check that code.");
    } finally {
      setBusy(false);
    }
  };

  if (!rewards) return null;
  return (
    <div className="space-y-2">
      {view.coupon ? (
        <div className="flex items-center justify-between rounded-lg border border-dashed border-primary bg-primary-soft pl-3 text-xs">
          <span className="flex min-w-0 items-center gap-1.5 text-primary-dark"><Tag size={14} aria-hidden className="shrink-0" /><span><b>{view.coupon.code}</b> · {view.autoApplied ? "best coupon applied for you" : view.coupon.label}</span></span>
          <button type="button" className="grid h-11 w-11 shrink-0 place-items-center" aria-label={`Remove coupon ${view.coupon.code}`} onClick={() => setCoupon({ mode: "none" })}><X size={15} /></button>
        </div>
      ) : choice.mode === "none" && view.lines.length > 0 ? (
        <button type="button" className="min-h-9 text-xs font-semibold text-primary-dark underline" onClick={() => setCoupon({ mode: "auto" })}>Apply my best coupon</button>
      ) : null}
      {view.couponNote && choice.mode === "manual" && <p role="status" className="text-xs font-medium text-danger-dark">{choice.code}: {view.couponNote}</p>}
      <form onSubmit={apply} noValidate>
        <div className="flex gap-2">
          <input value={code} onChange={(e) => { setCode(e.target.value); setError(null); }} aria-label="Promo code" placeholder="Promo code" autoCapitalize="characters" autoComplete="off"
            aria-invalid={Boolean(error)} aria-describedby={error ? "promo-error" : undefined}
            className="h-11 min-w-0 flex-1 rounded-full border border-[#8A8A8A] px-4 text-base uppercase placeholder:normal-case placeholder:text-ink-muted sm:text-sm" />
          <Button type="submit" variant="outline" disabled={busy}>{busy ? "Checking…" : "Apply"}</Button>
        </div>
        {error && <p id="promo-error" role="alert" className="mt-1 text-xs font-medium text-danger-dark">{error}</p>}
      </form>
    </div>
  );
}

export function Summary({ view }: { view: CartView }) {
  const shipping = useCart((s) => s.shipping);
  const t = view.totals;
  const saved = view.lines.reduce((s, l) => s + (l.basePrice - l.unitPrice) * l.qty, 0) + t.discount;
  const row = "flex justify-between gap-3";
  return (
    <dl className="space-y-1.5 text-sm">
      <div className={row}><dt>Subtotal ({t.itemCount})</dt><dd className="tabular-nums">{money(t.subtotal)}</dd></div>
      {t.bundleDiscount > 0 && <div className={`${row} text-success`}><dt>Bundle discount</dt><dd className="tabular-nums">−{money(t.bundleDiscount)}</dd></div>}
      {t.couponDiscount > 0 && <div className={`${row} text-success`}><dt>Coupon {view.coupon?.code}</dt><dd className="tabular-nums">−{money(t.couponDiscount)}</dd></div>}
      <div className={row}><dt>{shipping === "collection" ? "Collection" : "Delivery"}</dt><dd className={t.shipping === 0 ? "font-bold text-success" : "tabular-nums"}>{t.shipping === 0 ? "FREE" : money(t.shipping)}</dd></div>
      <div className={`${row} items-baseline border-t border-line pt-2`}><dt className="font-bold">Total</dt><dd className="price text-2xl">{money(t.total)}</dd></div>
      {saved > 0 && <div className="text-right text-xs font-semibold text-success">You save {money(saved)} on this order</div>}
    </dl>
  );
}

export function Upsells() {
  const inCart = useCart((s) => s.lines);
  const [items, setItems] = useState<Product[]>([]);
  const add = useAddToCart();
  useEffect(() => {
    const ctl = new AbortController();
    // A suggestion strip is optional, so a failed request just hides it.
    fetchProducts("max=1100&sort=sold&limit=14", ctl.signal).then((d) => setItems(d.items)).catch(() => undefined);
    return () => ctl.abort();
  }, []);
  const show = items.filter((p) => p.stock > 0 && !inCart.some((l) => l.productId === p.id)).slice(0, 8);
  if (!show.length) return null;
  return (
    <section aria-label="You may also like">
      <h3 className="mb-2 text-sm">You may also like</h3>
      <ul className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {show.map((p) => (
          <li key={p.id} className="w-28 shrink-0">
            <Link href={`/product/${p.slug}`} className="block">
              <span className="relative block aspect-square overflow-hidden rounded-lg"><ProductImage src={p.images[0] ?? ""} alt="" category={p.category_id.replace(/^cat_/, "") as CartLine["category"]} sizes="112px" /></span>
              <span className="mt-1 line-clamp-1 text-2xs">{p.name}</span>
            </Link>
            <Price sale={p.sale_price} base={p.base_price} className="[&_.price]:text-sm" />
            <Button size="sm" variant="soft" className="mt-1 w-full" onClick={() => add(p)} aria-label={`Add ${p.name} to cart`}>Add</Button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CheckoutButtons({ onNavigate }: { onNavigate?: () => void }) {
  const { checkout } = useShop();
  if (checkout === "closed") return <Button asChild size="lg" className="w-full"><Link href="/quote?cart=1" {...(onNavigate ? { onClick: onNavigate } : {})}>Ask us for these items</Link></Button>;
  return (
    <div className="space-y-2">
      <Button asChild size="lg" className="w-full"><Link href="/checkout" {...(onNavigate ? { onClick: onNavigate } : {})}>Proceed to checkout</Link></Button>
      <Button asChild size="lg" variant="dark" className="w-full"><Link href="/checkout?express=1" {...(onNavigate ? { onClick: onNavigate } : {})}>Buy with Apple Pay or Google Pay</Link></Button>
    </div>
  );
}
