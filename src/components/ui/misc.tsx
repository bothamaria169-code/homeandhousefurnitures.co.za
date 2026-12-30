import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

export const Skeleton = ({ className }: { className?: string }) => <div aria-hidden className={cn("shimmer rounded-lg", className)} />;

export const Card = ({ className, children }: { className?: string; children: ReactNode }) => <div className={cn("rounded-xl bg-white p-4", className)}>{children}</div>;

export function EmptyState({ icon, title, body, cta, href, children }: { icon: ReactNode; title: string; body: string; cta?: string; href?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-xl bg-white px-6 py-12 text-center">
      <div className="mb-3 grid h-16 w-16 place-items-center rounded-full bg-primary-soft text-primary-dark" aria-hidden>{icon}</div>
      <h2 className="text-lg">{title}</h2>
      <p className="mt-1 max-w-sm text-ink-muted">{body}</p>
      {cta && href && <Button asChild className="mt-5"><Link href={href}>{cta}</Link></Button>}
      {children}
    </div>
  );
}

export function QtyStepper({ value, max, onChange, label, small }: { value: number; max: number; onChange: (n: number) => void; label: string; small?: boolean }) {
  const btn = cn("grid place-items-center rounded-full hover:bg-black/5 disabled:opacity-35", small ? "h-9 w-9" : "h-11 w-11");
  return (
    <div role="group" aria-label={`Quantity of ${label}`} className="inline-flex items-center rounded-full border border-ink/30 bg-white">
      <button type="button" className={btn} disabled={value <= 1} onClick={() => onChange(value - 1)} aria-label="Decrease quantity"><Minus size={14} /></button>
      <span className="min-w-6 text-center font-bold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={btn} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label="Increase quantity"><Plus size={14} /></button>
    </div>
  );
}

export function PageTitle({ title, sub }: { title: string; sub?: string }) {
  return <div className="mb-4 mt-4 lg:mt-6"><h1 className="text-2xl lg:text-3xl">{title}</h1>{sub && <p className="mt-1 max-w-2xl text-ink-muted">{sub}</p>}</div>;
}
