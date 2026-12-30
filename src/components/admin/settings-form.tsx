"use client";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, TextField } from "@/components/ui/field";
import { Card } from "@/components/ui/misc";
import { settingsSchema, type Settings } from "@/lib/shop-types";
import { focusFirstError, num, optionalNum, problems, sendJson } from "./send";

const text = (n: number | null | undefined) => (n === null || n === undefined ? "" : String(n));

export function SettingsForm({ settings: s }: { settings: Settings | null }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [v, setV] = useState({
    phone: s?.phone ?? "", whatsapp: s?.whatsapp ?? "", email: s?.email ?? "", notifyEmail: s?.notifyEmail ?? "",
    collectionAddress: s?.collectionAddress ?? "", collectionHours: s?.collectionHours ?? "", deliveryAreas: s?.deliveryAreas ?? "",
    standardFee: text(s?.standardFee), freeThreshold: text(s?.freeThreshold), expressFee: text(s?.expressFee),
    standardMin: text(s?.standardDays[0]), standardMax: text(s?.standardDays[1]), expressMin: text(s?.expressDays[0] ?? 2), expressMax: text(s?.expressDays[1] ?? 3),
    returnsPolicy: s?.returnsPolicy ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const bind = (k: keyof typeof v, errorKey: string = k) => ({ value: v[k], error: errors[errorKey] || undefined, onChange: (e: { target: { value: string } }) => { setV({ ...v, [k]: e.target.value }); setErrors({ ...errors, [errorKey]: "" }); } });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = settingsSchema.safeParse({
      ...v, standardFee: num(v.standardFee), freeThreshold: optionalNum(v.freeThreshold), expressFee: optionalNum(v.expressFee),
      standardDays: [num(v.standardMin), num(v.standardMax)], expressDays: [num(v.expressMin), num(v.expressMax)],
    });
    if (!parsed.success) {
      const found = problems(parsed.error.issues);
      setErrors({ ...found, "standardDays.0": found["standardDays.0"] ?? found.standardDays ?? "", "expressDays.0": found["expressDays.0"] ?? found.expressDays ?? "" });
      toast.error("Please fix the fields marked in red.");
      return void focusFirstError(form.current);
    }
    setErrors({}); setBusy(true);
    try { await sendJson("/api/admin/settings", "PUT", parsed.data); toast.success("Saved. Your website is updated."); router.refresh(); }
    catch (err) { toast.error(err instanceof Error ? err.message : "Couldn't save."); }
    setBusy(false);
  };
  const grid = "grid gap-3 sm:grid-cols-2";
  const rand = { type: "number", inputMode: "decimal" as const, min: 0, step: "0.01" };
  const days = { type: "number", inputMode: "numeric" as const, min: 0 };
  return (
    <form ref={form} onSubmit={submit} noValidate className="space-y-3">
      <Card><h2 className="mb-3 text-base">Contact details</h2><div className={grid}>
        <Field label="Phone" type="tel" {...bind("phone")} /><Field label="WhatsApp number (optional)" type="tel" {...bind("whatsapp")} />
        <Field label="Email shoppers see" type="email" {...bind("email")} /><Field label="Send quote requests to" type="email" hint="Only you see this one." {...bind("notifyEmail")} />
      </div></Card>
      <Card><h2 className="mb-3 text-base">Collection</h2><div className={grid}>
        <Field label="Collection address" maxLength={300} hint="Leave empty if it isn't ready yet." {...bind("collectionAddress")} /><Field label="Days and hours" maxLength={200} placeholder="Mon to Fri 8:00 to 17:00" {...bind("collectionHours")} />
      </div></Card>
      <Card><h2 className="mb-3 text-base">Delivery</h2>
        <Field label="Areas you deliver to" maxLength={500} placeholder="For example, all of Gauteng" {...bind("deliveryAreas")} />
        <div className={`${grid} mt-3`}>
          <Field label="Delivery charge (R)" {...rand} {...bind("standardFee")} /><Field label="Free delivery on orders over (R)" hint="Leave empty if you never deliver for free." {...rand} {...bind("freeThreshold")} />
          <div className="grid grid-cols-2 gap-3"><Field label="Takes from (days)" {...days} {...bind("standardMin", "standardDays.0")} /><Field label="To (days)" {...days} {...bind("standardMax", "standardDays.1")} /></div>
          <Field label="Express charge (R)" hint="Leave empty if you don't offer express." {...rand} {...bind("expressFee")} />
          {v.expressFee.trim() !== "" && <div className="grid grid-cols-2 gap-3"><Field label="Express from (days)" {...days} {...bind("expressMin", "expressDays.0")} /><Field label="Express to (days)" {...days} {...bind("expressMax", "expressDays.1")} /></div>}
        </div></Card>
      <Card><h2 className="mb-3 text-base">Returns and refunds</h2><TextField label="Your returns policy" className="min-h-48" maxLength={8000} hint="Say how long shoppers have, who pays to send it back, and how fast you refund. South African law gives online shoppers cancellation and refund rights, so ask a lawyer to check it." {...bind("returnsPolicy")} /></Card>
      <Button type="submit" size="lg" className="w-full" disabled={busy}>{busy ? "Saving…" : "Save settings"}</Button>
    </form>
  );
}
