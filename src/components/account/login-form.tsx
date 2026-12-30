"use client";
import { MailCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Card } from "@/components/ui/misc";
import { hasSupabase } from "@/lib/env";
import { browserSupabase } from "@/lib/supabase/client";
import { isEmail } from "@/lib/utils";
import { useUser } from "@/store/user";

export function LoginForm({ failed }: { failed: boolean }) {
  const router = useRouter();
  const setProfile = useUser((s) => s.setProfile);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>(failed ? "That sign-in link didn't work. Please try again." : undefined);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const db = browserSupabase();
  const redirectTo = () => `${window.location.origin}/auth/callback`;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) return setError("Enter a valid email, like name@example.com");
    setError(undefined);
    if (!db) { setProfile({ name: "", email: email.trim() }); toast.success("Signed in to the demo"); return router.push("/account"); }
    setBusy(true);
    const { error: err } = await db.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: redirectTo() } });
    setBusy(false);
    if (err) setError(err.message); else setSent(true);
  };
  const social = async (provider: "google" | "facebook") => {
    const { error: err } = (await db?.auth.signInWithOAuth({ provider, options: { redirectTo: redirectTo() } })) ?? { error: null };
    if (err) setError(err.message);
  };

  return (
    <div className="mx-auto max-w-sm pt-10">
      <Card className="space-y-4 p-6">
        {sent ? (
          <div className="text-center" role="status"><MailCheck size={44} className="mx-auto mb-2 text-success" aria-hidden /><h1 className="text-xl">Check your email</h1><p className="mt-1 text-ink-muted">We sent a sign-in link to {email}.</p></div>
        ) : (
          <>
            <div><h1 className="text-2xl">Sign in or join</h1><p className="mt-1 text-ink-muted">No password. New here? This creates your account.</p></div>
            {!hasSupabase && <p className="rounded-lg bg-accent-soft p-3 text-xs"><b>Demo store.</b> Your details stay in this browser and no email is sent.</p>}
            {hasSupabase && <div className="space-y-2"><Button variant="outline" size="lg" className="w-full" onClick={() => void social("google")}>Continue with Google</Button><Button variant="outline" size="lg" className="w-full" onClick={() => void social("facebook")}>Continue with Facebook</Button><p className="text-center text-xs text-ink-muted">or</p></div>}
            <form onSubmit={submit} noValidate className="space-y-3"><Field label="Email" type="email" autoComplete="email" value={email} error={error} onChange={(e) => { setEmail(e.target.value); setError(undefined); }} /><Button type="submit" size="lg" className="w-full" disabled={busy}>{busy ? "Sending…" : hasSupabase ? "Email me a sign-in link" : "Continue"}</Button></form>
            <p className="text-center text-xs"><Link href="/shop" className="underline">Keep shopping as a guest</Link></p>
          </>
        )}
      </Card>
    </div>
  );
}
