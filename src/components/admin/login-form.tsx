"use client";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { sendJson } from "./send";

export function LoginForm() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try { await sendJson("/api/admin/login", "POST", { password }); window.location.assign("/admin"); }
    catch (err) { setError(err instanceof Error ? err.message : "Couldn't sign in."); setBusy(false); }
  };
  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      <Field label="Password" type="password" autoComplete="current-password" autoFocus value={password} error={error} onChange={(e) => { setPassword(e.target.value); setError(undefined); }} />
      <Button type="submit" size="lg" className="w-full" disabled={busy || !password}>{busy ? "Signing in…" : "Sign in"}</Button>
    </form>
  );
}
