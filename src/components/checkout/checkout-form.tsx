"use client";
import { Lock, ShoppingCart, Zap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { PromoCode, Summary } from "@/components/cart/cart-parts";
import { ProductImage } from "@/components/product/product-image";
import { Button } from "@/components/ui/button";
import { Field, SelectField } from "@/components/ui/field";
import { Card, EmptyState, PageTitle, Skeleton } from "@/components/ui/misc";
import { provinceFromCode, PROVINCES } from "@/lib/address";
import { fetchByIds } from "@/lib/api";
import { addressSchemaFor, emailSchema, type CheckoutBody } from "@/lib/checkout-schema";
import { useShop } from "@/components/shop-context";
import { coinsFor } from "@/lib/site";
import type { Address, Order, ShippingMethod } from "@/lib/types";
import { cn, deliveryWindow, money } from "@/lib/utils";
import { useCart } from "@/store/cart";
import { useCartView } from "@/store/hooks";
import { useUser } from "@/store/user";

const blank: Address = { name: "", phone: "", line1: "", line2: "", city: "", state: "", zip: "", country: "ZA" };
type FormKey = "email" | keyof Address;
type Errors = Partial<Record<FormKey, string>>;

export function CheckoutForm({ live, cancelled, highlightExpress }: { live: boolean; cancelled: string | null; highlightExpress: boolean }) {
  const { rules, collection } = useShop();
  const router = useRouter();
  const view = useCartView();
  const { shipping, setShipping, refresh, clear } = useCart();
  const { addresses, addOrder, removeOrder, saveAddress, addCoins } = useUser();
  const formRef = useRef<HTMLFormElement>(null);
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState<Address>(blank);
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState<string | null>(null);
  const collect = shipping === "collection";
  const canCollect = !live || collection !== "";
  const [busy, setBusy] = useState<"pay" | "express" | null>(null);

  useEffect(() => {
    // Prefill from what this shopper used last time.
    const u = useUser.getState();
    setEmail((e) => e || u.profile?.email || u.orders[0]?.email || "");
    const last = u.addresses[0];
    if (last) setAddress((a) => (a.line1 ? a : last));
  }, []);
  useEffect(() => { if (collect && !canCollect) setShipping("standard"); }, [collect, canCollect, setShipping]);
  useEffect(() => { if (cancelled) removeOrder(cancelled); }, [cancelled, removeOrder]);

  const validate = (): Errors => {
    const out: Errors = {};
    const e = emailSchema.safeParse(email);
    if (!e.success) out.email = e.error.issues[0]?.message ?? "Enter your email";
    const a = addressSchemaFor(shipping).safeParse(address);
    if (!a.success) for (const i of a.error.issues) { const k = i.path[0] as keyof Address; out[k] ??= i.message; }
    return out;
  };
  const blur = (k: FormKey) => () => { const msg = validate()[k]; setErrors((e) => ({ ...e, [k]: msg })); };
  const setField = (k: keyof Address, v: string) => {
    setAddress((a) => {
      const next = { ...a, [k]: v } as Address;
      const state = k === "zip" ? provinceFromCode(v) : null;
      return state ? { ...next, state } : next;
    });
    setErrors((e) => ({ ...e, [k]: undefined, ...(k === "zip" ? { state: undefined } : {}) }));
  };

  const place = async (express: boolean) => {
    setProblem(null);
    if (!express) {
      const found = validate();
      setErrors(found);
      if (Object.values(found).some(Boolean)) {
        requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
        return;
      }
    }
    setBusy(express ? "express" : "pay");
    const body: CheckoutBody = {
      items: view.lines.map((l) => ({ variantId: l.variantId, qty: l.qty, ...(l.bundle ? { bundleId: l.bundle.id } : {}) })),
      couponCode: view.coupon?.code ?? null, shippingMethod: shipping, expectedTotal: view.totals.total,
      express, email: express ? null : email.trim(), address: express ? null : address,
    };
    try {
      const res = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = (await res.json()) as { order?: Order; url?: string | null; error?: string };
      if (!res.ok || !data.order) {
        // Pull fresh prices and stock, so the page matches what the server just said.
        await fetchByIds(Array.from(new Set(view.lines.map((l) => l.productId)))).then(refresh).catch(() => undefined);
        setProblem(data.error ?? "We couldn't place the order. Please try again.");
        setBusy(null);
        return;
      }
      if (!express && !collect) saveAddress(address);
      addOrder(data.order);
      if (data.url) {
        window.location.assign(data.url); // On to Stripe. The cart clears once payment is confirmed.
        return;
      }
      addCoins(coinsFor(data.order.total));
      router.push(`/checkout/success?order=${data.order.order_number}`);
      window.setTimeout(clear, 800);
    } catch {
      setProblem("We couldn't reach the store. Check your connection and try again. You haven't been charged.");
      setBusy(null);
    }
  };

  if (!view.ready) return <div className="space-y-3 pt-6" role="status" aria-label="Loading checkout"><Skeleton className="h-9 w-40" /><Skeleton className="h-96" /></div>;
  if (!view.lines.length) return <div className="pt-6"><EmptyState icon={<ShoppingCart />} title="Nothing to check out yet" body="Add something you love and come straight back." cta="Browse deals" href="/shop" /></div>;

  const methods: { id: ShippingMethod; label: string; days: readonly [number, number]; price: string }[] = [
    { id: "standard", label: "Standard delivery", days: rules.standardDays, price: view.totals.freeStandard ? "FREE" : money(rules.standardFee) },
    ...(rules.expressFee !== null ? [{ id: "express" as const, label: "Express delivery", days: rules.expressDays, price: money(rules.expressFee) }] : []),
  ];
  const text = (k: keyof Address, label: string, autoComplete: string, extra: { wrapClass?: string; inputMode?: "tel" | "numeric"; type?: string } = {}) => (
    <Field label={label} autoComplete={autoComplete} value={address[k]} error={errors[k]} onChange={(e) => setField(k, e.target.value)} onBlur={blur(k)} {...extra} />
  );

  return (
    <div className="pb-8">
      <PageTitle title="Checkout" sub="No account needed. You can make one afterwards." />
      {!live && <p className="mb-3 rounded-xl bg-accent-soft p-3 text-xs"><b>Demo store.</b> Payments are switched off, so you won&apos;t be charged and nothing will ship.</p>}
      {cancelled && <p className="mb-3 rounded-xl bg-accent-soft p-3 text-xs">Payment cancelled. You haven&apos;t been charged and your cart is still here.</p>}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[1fr_400px] lg:gap-6">
        <form ref={formRef} noValidate onSubmit={(e: FormEvent) => { e.preventDefault(); void place(false); }} className="min-w-0 space-y-3">
          <Card className={cn(highlightExpress && "ring-2 ring-primary")}>
            <h2 className="mb-2 flex items-center gap-1.5 text-base"><Zap size={17} aria-hidden />Express checkout</h2>
            {/* TODO(production): swap for Stripe's Express Checkout Element to open the wallet without leaving this page. */}
            <div className="grid grid-cols-2 gap-2">{["Apple Pay", "Google Pay"].map((w) => <Button key={w} variant="dark" size="lg" disabled={busy !== null} onClick={() => void place(true)}>{busy === "express" ? "Opening…" : w}</Button>)}</div>
            <p className="mt-2 text-center text-xs text-ink-muted">or pay by card below</p>
          </Card>
          <Card>
            <fieldset><legend className="mb-3 font-display text-base font-bold">How would you like to get it?</legend>
              <div className="grid grid-cols-2 gap-2">{([["standard", "Deliver to me", "To your door"], ["collection", "I'll collect", "Free"]] as const).filter(([id]) => id !== "collection" || canCollect).map(([id, label, note]) => {
                const on = (id === "collection") === collect;
                return (
                  <label key={id} className={cn("flex min-h-16 cursor-pointer items-center gap-3 rounded-lg border-2 px-3", on ? "border-primary bg-primary-soft" : "border-line")}>
                    <input type="radio" name="fulfilment" className="h-5 w-5 shrink-0 accent-[#B34700]" checked={on} onChange={() => { setShipping(id); setErrors({}); }} />
                    <span><b>{label}</b><span className="block text-xs text-ink-muted">{note}</span></span>
                  </label>
                );
              })}</div>
              {collect && <p className="mt-3 text-xs">Collect from: <b>{collection || "Address to be confirmed"}</b>. We&apos;ll contact you when your order is ready.</p>}
            </fieldset>
          </Card>
          <Card><h2 className="mb-3 text-base">Contact</h2><Field label="Email" type="email" autoComplete="email" inputMode="email" value={email} error={errors.email} hint="For your receipt and tracking updates." onChange={(e) => { setEmail(e.target.value); setErrors((x) => ({ ...x, email: undefined })); }} onBlur={blur("email")} /></Card>
          <Card>
            <h2 className="mb-3 text-base">{collect ? "Who is collecting?" : "Delivery address"}</h2>
            {!collect && addresses.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Saved addresses">{addresses.map((a) => <button key={a.line1 + a.zip + a.name} type="button" onClick={() => { setAddress(a); setErrors({}); }} aria-pressed={address.line1 === a.line1 && address.zip === a.zip} className="min-h-11 rounded-lg border-2 border-line px-3 text-left text-xs aria-pressed:border-primary aria-pressed:bg-primary-soft"><b>{a.name}</b><br />{a.line1}, {a.city}</button>)}</div>
            )}
            {/* Browser autofill works through the autocomplete attributes, and the postal code fills in the province.
                TODO(production): add Google Places or Mapbox for type-ahead street addresses. */}
            <div className="grid grid-cols-6 gap-3">
              {text("name", "Full name", "shipping name", { wrapClass: "col-span-6 sm:col-span-3" })}
              {text("phone", "Phone", "shipping tel", { wrapClass: "col-span-6 sm:col-span-3", inputMode: "tel", type: "tel" })}
              {!collect && <>
              {text("line1", "Street address", "shipping address-line1", { wrapClass: "col-span-6 sm:col-span-4" })}
              {text("line2", "Unit, complex (optional)", "shipping address-line2", { wrapClass: "col-span-6 sm:col-span-2" })}
              {text("zip", "Postal code", "shipping postal-code", { wrapClass: "col-span-2", inputMode: "numeric" })}
              <SelectField label="Province" autoComplete="shipping address-level1" wrapClass="col-span-2" value={address.state} error={errors.state} onChange={(e) => setField("state", e.target.value)}><option value="">Choose</option>{PROVINCES.map((s) => <option key={s}>{s}</option>)}</SelectField>
              {text("city", "City", "shipping address-level2", { wrapClass: "col-span-2" })}
              </>}
            </div>
          </Card>
          {!collect && <Card>
            <fieldset><legend className="mb-3 font-display text-base font-bold">Delivery speed</legend>
              <div className="space-y-2">{methods.map((o) => (
                <label key={o.id} className={cn("flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border-2 px-3", shipping === o.id ? "border-primary bg-primary-soft" : "border-line")}>
                  <input type="radio" name="shipping" className="h-5 w-5 accent-[#B34700]" checked={shipping === o.id} onChange={() => setShipping(o.id)} />
                  <span className="flex-1"><b>{o.label}</b><span className="block text-xs text-ink-muted">Arrives {deliveryWindow(new Date(), o.days)}</span></span>
                  <b className={o.price === "FREE" ? "text-success" : ""}>{o.price}</b>
                </label>
              ))}</div>
            </fieldset>
          </Card>}
          <Card>
            <h2 className="mb-2 text-base">Payment</h2>
            <p className="flex items-center gap-2 text-ink-muted"><Lock size={16} className="shrink-0" aria-hidden />{live ? "You'll enter your card on Stripe's secure page. We never see your card number." : "Your payment options would appear here. In this demo the order is placed without one."}</p>
          </Card>
          {problem && <p role="alert" className="rounded-xl bg-danger-soft p-3 font-medium text-danger-dark">{problem}</p>}
          <Button type="submit" size="lg" className="w-full" disabled={busy !== null}>{busy === "pay" ? "One moment…" : live ? `Continue to payment · ${money(view.totals.total)}` : `Place demo order · ${money(view.totals.total)}`}</Button>
          <p className="text-center text-xs text-ink-muted">By ordering you agree to our <Link href="/terms" className="underline">terms</Link> and <Link href="/privacy" className="underline">privacy policy</Link>.</p>
        </form>
        <Card className="order-first space-y-4 lg:order-none lg:sticky lg:top-32 lg:self-start">
          <h2 className="text-base">Order summary</h2>
          <ul className="max-h-64 space-y-2 overflow-y-auto" tabIndex={0} aria-label="Items in your order">{view.lines.map((l) => (
            <li key={l.key} className="flex items-center gap-3 text-xs">
              <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md"><ProductImage src={l.image} alt="" category={l.category} sizes="48px" /></span>
              <span className="min-w-0 flex-1"><span className="line-clamp-1 font-medium">{l.name}</span><span className="text-ink-muted">{l.label} · Qty {l.qty}</span></span>
              <b className="tabular-nums">{money(l.unitPrice * l.qty)}</b>
            </li>
          ))}</ul>
          <PromoCode view={view} /><Summary view={view} />
        </Card>
      </div>
    </div>
  );
}
