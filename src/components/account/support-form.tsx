"use client";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, SelectField, TextField } from "@/components/ui/field";
import { Card } from "@/components/ui/misc";
import { getJson } from "@/lib/api";
import { site } from "@/lib/site";
import { isEmail } from "@/lib/utils";

/** Sends through SMTP2GO. If email is not set up, opens the shopper's own email app instead. */
export function SupportForm() {
  const [v, setV] = useState({ email: "", topic: "Order", message: "", website: "" });
  const [errors, setErrors] = useState<{ email?: string | undefined; message?: string | undefined; form?: string | undefined }>({});
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const bad = { email: isEmail(v.email) ? undefined : "Enter a valid email so we can reply", message: v.message.trim().length < 10 ? "Tell us a little more (at least 10 characters)" : undefined };
    setErrors(bad);
    if (bad.email || bad.message) return;
    setState("busy");
    try {
      const { sent } = await getJson<{ sent: boolean }>("/api/support", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
      if (sent) return setState("sent");
      window.location.href = `mailto:${site.supportEmail}?subject=${encodeURIComponent(`${v.topic} question`)}&body=${encodeURIComponent(v.message)}`;
      setState("idle");
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : "Your message didn't send. Please try again." });
      setState("idle");
    }
  };
  if (state === "sent") return <Card className="self-start"><div role="status"><h2 className="text-lg">Message sent</h2><p className="mt-1 text-ink-muted">Thanks! We&apos;ll reply to {v.email}.</p></div></Card>;
  return (
    <Card className="self-start"><h2 className="mb-3 text-lg">Send us a message</h2><form onSubmit={submit} noValidate className="space-y-3">
      <Field label="Your email" type="email" autoComplete="email" value={v.email} error={errors.email} onChange={(e) => setV({ ...v, email: e.target.value })} />
      <SelectField label="Topic" value={v.topic} onChange={(e) => setV({ ...v, topic: e.target.value })}>{["Order", "Delivery", "Return or refund", "Product", "Something else"].map((t) => <option key={t}>{t}</option>)}</SelectField>
      <TextField label="Message" maxLength={4000} value={v.message} error={errors.message} onChange={(e) => setV({ ...v, message: e.target.value })} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={v.website} onChange={(e) => setV({ ...v, website: e.target.value })} />
      {errors.form && <p role="alert" className="font-medium text-danger-dark">{errors.form}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Send message"}</Button>
    </form></Card>
  );
}
