"use client";
import { CircleCheck, Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, TextField } from "@/components/ui/field";
import { Card } from "@/components/ui/misc";
import { getJson } from "@/lib/api";
import { QUOTE_DELIVERY, QUOTE_FOR, quoteSchema } from "@/lib/quote-schema";
import { useCart } from "@/store/cart";
import { cn } from "@/lib/utils";

interface Row { id: number; what: string; qty: string }

export function QuoteForm({ item, fromCart }: { item: string; fromCart: boolean }) {
  const [v, setV] = useState({ name: "", company: "", email: "", phone: "", kind: QUOTE_FOR[0] as string, delivery: QUOTE_DELIVERY[0] as string, area: "", notes: "", website: "" });
  const [rows, setRows] = useState<Row[]>([{ id: 0, what: item, qty: "1" }]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const nextId = useRef(1);
  const form = useRef<HTMLFormElement>(null);

  // Coming from the cart: list what is in it. Runs after mount, because the cart lives in the browser.
  useEffect(() => {
    const lines = useCart.getState().lines.slice(0, 20);
    if (!fromCart || !lines.length) return;
    setRows(lines.map((l, i) => ({ id: i, what: (l.label === "Standard" ? l.name : `${l.name} (${l.label})`).slice(0, 200), qty: String(l.qty) })));
    nextId.current = lines.length;
  }, [fromCart]);

  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => { setV({ ...v, [k]: e.target.value }); setErrors({ ...errors, [k]: "" }); };
  const setRow = (id: number, patch: Partial<Row>) => { setRows(rows.map((r) => (r.id === id ? { ...r, ...patch } : r))); setErrors({}); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const body = { ...v, items: rows.map((r) => ({ what: r.what, qty: r.qty.trim() ? Number(r.qty) : NaN })) };
    const parsed = quoteSchema.safeParse(body);
    if (!parsed.success) {
      const found: Record<string, string> = {};
      for (const i of parsed.error.issues) found[i.path.join(".")] ??= i.message;
      setErrors(found);
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
      return;
    }
    setErrors({});
    setState("busy");
    try {
      await getJson("/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      if (fromCart) useCart.getState().clear();
      setState("sent");
      window.scrollTo({ top: 0 });
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : "Your request didn't send. Please try again." });
      setState("idle");
    }
  };

  if (state === "sent") return <Card className="text-center"><div role="status"><CircleCheck size={48} className="mx-auto text-success" aria-hidden /><h2 className="mt-2 text-xl">Request sent</h2><p className="mt-1 text-ink-muted">Thanks, {v.name.trim()}. Our team will reply to {v.email.trim()} with a price.</p></div></Card>;

  const err = (k: string) => errors[k] || undefined;
  const choice = (name: "kind" | "delivery", legend: string, options: readonly string[]) => (
    <fieldset><legend className="mb-2 font-display text-base font-bold">{legend}</legend>
      <div className="grid gap-2 sm:grid-cols-3">{options.map((o) => (
        <label key={o} className={cn("flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border-2 px-3 font-semibold", v[name] === o ? "border-primary bg-primary-soft" : "border-line")}>
          <input type="radio" name={name} value={o} checked={v[name] === o} onChange={set(name)} className="h-5 w-5 shrink-0 accent-[#B34700]" />{o}
        </label>
      ))}</div>
    </fieldset>
  );
  return (
    <form ref={form} onSubmit={submit} noValidate className="space-y-3">
      <Card>{choice("kind", "What is it for?", QUOTE_FOR)}</Card>
      <Card>
        <h2 className="mb-3 text-base">What do you need?</h2>
        <ul className="space-y-3">{rows.map((r, i) => (
          <li key={r.id} className="flex items-start gap-2">
            <Field label={`Item ${i + 1}`} wrapClass="min-w-0 flex-1" maxLength={200} placeholder="For example, steel workbench, 2 m" value={r.what} error={err(`items.${i}.what`)} onChange={(e) => setRow(r.id, { what: e.target.value })} />
            <Field label="How many" wrapClass="w-24 shrink-0" type="number" inputMode="numeric" min={1} value={r.qty} error={err(`items.${i}.qty`)} onChange={(e) => setRow(r.id, { qty: e.target.value })} />
            {rows.length > 1 && <button type="button" aria-label={`Remove item ${i + 1}`} className="mt-5 grid h-11 w-11 shrink-0 place-items-center text-ink-muted hover:text-danger-dark" onClick={() => { setRows(rows.filter((x) => x.id !== r.id)); setErrors({}); }}><Trash2 size={17} /></button>}
          </li>
        ))}</ul>
        {rows.length < 20 && <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => setRows([...rows, { id: nextId.current++, what: "", qty: "1" }])}><Plus size={15} aria-hidden />Add another item</Button>}
        <div className="mt-4"><TextField label="Sizes, colours, deadline or anything else (optional)" maxLength={3000} value={v.notes} error={err("notes")} onChange={set("notes")} /></div>
      </Card>
      <Card className="space-y-3">
        {choice("delivery", "Delivery or collection?", QUOTE_DELIVERY)}
        {v.delivery === "Deliver to me" && <Field label="Town or suburb" autoComplete="address-level2" value={v.area} error={err("area")} onChange={set("area")} />}
      </Card>
      <Card>
        <h2 className="mb-3 text-base">Where do we send it?</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Your name" autoComplete="name" value={v.name} error={err("name")} onChange={set("name")} />
          <Field label="Company (optional)" autoComplete="organization" value={v.company} error={err("company")} onChange={set("company")} />
          <Field label="Email" type="email" inputMode="email" autoComplete="email" value={v.email} error={err("email")} onChange={set("email")} />
          <Field label="Phone" type="tel" inputMode="tel" autoComplete="tel" value={v.phone} error={err("phone")} onChange={set("phone")} />
        </div>
      </Card>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={v.website} onChange={set("website")} />
      {errors.form && <p role="alert" className="rounded-xl bg-danger-soft p-3 font-medium text-danger-dark">{errors.form}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Get my quote"}</Button>
    </form>
  );
}
