"use client";
import { Share2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Card } from "@/components/ui/misc";
import { share } from "@/lib/share";
import { site } from "@/lib/site";
import { fullDate, isEmail } from "@/lib/utils";
import { useHydrated } from "@/store/hooks";
import { useUser } from "@/store/user";

/**
 * TODO(production): save invites to the `referrals` table, email them, read
 * ?ref= at sign-up, and grant the R200 from the Stripe webhook after the
 * friend's first paid order. None of that happens in the demo.
 */
export function Referral() {
  const ready = useHydrated();
  const { referralCode, ensureReferralCode, invites, invite } = useUser();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  useEffect(() => ensureReferralCode(), [ensureReferralCode]);
  const link = ready && referralCode ? `${window.location.origin}/?ref=${referralCode}` : "";
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) return setError("Enter a valid email, like friend@example.com");
    if (!invite(email)) return setError("You've already added this friend.");
    setEmail(""); setError(undefined);
    toast.success("Friend added", { description: "Demo store: no email was sent. Share your link instead." });
  };
  return (
    <div className="mx-auto max-w-3xl space-y-3 pt-4">
      <section className="rounded-2xl bg-primary p-6 text-center lg:p-10"><h1 className="text-3xl lg:text-5xl">Invite friends, earn R200 each</h1><p className="mx-auto mt-2 max-w-md">They get R200 off their first order. You get R200 when it ships.</p>
        <div className="mx-auto mt-5 flex max-w-md flex-col gap-2 sm:flex-row"><input readOnly aria-label="Your invite link" value={link} onFocus={(e) => e.target.select()} className="h-12 min-w-0 flex-1 rounded-full bg-white px-4 text-base sm:text-sm" /><Button size="lg" variant="dark" disabled={!link} onClick={() => void share(site.name, "Get R200 off your first order:", link)}><Share2 size={16} aria-hidden />Share link</Button></div></section>
      <ol className="grid gap-2 sm:grid-cols-3">{[["Share your link", "Send it by text, email or social."], ["They order", "Your friend gets R200 off their first order."], ["You earn R200", "It lands in your coupons once their order ships."]].map(([t, b], i) => <li key={t}><Card className="h-full"><span className="price text-2xl text-primary-dark">{i + 1}</span><p className="font-bold">{t}</p><p className="text-xs text-ink-muted">{b}</p></Card></li>)}</ol>
      <Card><h2 className="mb-3 text-lg">Your friends</h2><form onSubmit={submit} noValidate className="flex items-start gap-2"><Field label="Friend's email" type="email" autoComplete="off" value={email} error={error} wrapClass="flex-1" onChange={(e) => { setEmail(e.target.value); setError(undefined); }} /><Button type="submit" className="mt-5">Add</Button></form>
        {ready && invites.length > 0 ? <ul className="mt-4 divide-y divide-line">{invites.map((i) => <li key={i.email} className="flex justify-between gap-3 py-2 text-xs"><span className="truncate">{i.email}</span><span className="shrink-0 text-ink-muted">Added {fullDate(i.sentAt)}</span></li>)}</ul> : <p className="mt-4 text-xs text-ink-muted">Nobody yet. Who do you know with an empty living room?</p>}</Card>
    </div>
  );
}
