"use client";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Card } from "@/components/ui/misc";
import { getJson } from "@/lib/api";
import type { Order } from "@/lib/types";
import { isEmail } from "@/lib/utils";
import { useUser } from "@/store/user";
import { OrderCard } from "./order-view";

export function TrackForm() {
  const local = useUser((s) => s.orders);
  const [number, setNumber] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ number?: string | undefined; email?: string | undefined; form?: string | undefined }>({});
  const [order, setOrder] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const n = number.trim().toUpperCase();
    const bad = { number: n.length < 5 ? "Enter your order number, like HH-7K2M9QXA4T" : undefined, email: isEmail(email) ? undefined : "Enter the email you ordered with" };
    setErrors(bad);
    setOrder(null);
    if (bad.number || bad.email) return;
    const mine = local.find((o) => o.demo && o.order_number === n && o.email.toLowerCase() === email.trim().toLowerCase());
    if (mine) return setOrder(mine);
    setBusy(true);
    try { setOrder((await getJson<{ order: Order }>("/api/orders/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderNumber: n, email }) })).order); }
    catch (err) { setErrors({ form: err instanceof Error ? err.message : "Tracking is unavailable right now." }); }
    finally { setBusy(false); }
  };
  return (
    <div className="space-y-4">
      <Card><form onSubmit={submit} noValidate className="grid gap-3 sm:grid-cols-2">
        <Field label="Order number" value={number} error={errors.number} autoCapitalize="characters" autoComplete="off" onChange={(e) => setNumber(e.target.value)} />
        <Field label="Email" type="email" autoComplete="email" value={email} error={errors.email} onChange={(e) => setEmail(e.target.value)} />
        <Button type="submit" size="lg" className="sm:col-span-2" disabled={busy}>{busy ? "Looking…" : "Track order"}</Button>
      </form>{errors.form && <p role="alert" className="mt-3 font-medium text-danger-dark">{errors.form}</p>}</Card>
      <div aria-live="polite">{order && <OrderCard order={order} />}</div>
    </div>
  );
}
