"use client";
import { Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn, compact, money } from "@/lib/utils";

export function Rating({ value, count, sold, className }: { value: number; count?: number; sold?: number; className?: string }) {
  return (
    <span className={cn("flex items-center gap-1 text-2xs text-ink-muted", className)}>
      {value > 0 ? (
        <>
          <Star size={12} className="fill-[#F5A300] text-[#F5A300]" aria-hidden />
          <span className="font-semibold text-ink"><span className="sr-only">Rated </span>{value.toFixed(1)}<span className="sr-only"> out of 5</span></span>
          {count !== undefined && <span>({count.toLocaleString("en-US")})</span>}
        </>
      ) : <span>No reviews yet</span>}
      {sold !== undefined && sold > 0 && <span className="truncate">· {compact(sold)} sold</span>}
    </span>
  );
}

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span role="img" aria-label={`${value} out of 5 stars`} className="inline-flex">
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={size} aria-hidden className={n <= Math.round(value) ? "fill-[#F5A300] text-[#F5A300]" : "fill-line text-line"} />)}
    </span>
  );
}

export function Price({ sale, base, className, big }: { sale: number; base: number; className?: string; big?: boolean }) {
  return (
    <span className={cn("flex flex-wrap items-baseline gap-x-1.5", className)}>
      <span className="sr-only">{base > sale ? "Sale price" : "Price"}</span>
      <span className={cn("price text-danger-dark", big ? "text-3xl lg:text-4xl" : "text-lg")}>{money(sale)}</span>
      {base > sale && <><span className="sr-only">Original price</span><s className={cn("text-ink-muted", big ? "text-base" : "text-2xs")}>{money(base)}</s></>}
    </span>
  );
}

/** Units left, from real stock. The bar empties as stock runs down. */
export function StockBar({ stock, className }: { stock: number; className?: string }) {
  const width = Math.max(6, Math.min(100, (stock / 60) * 100));
  return (
    <div className={className}>
      <div className="h-1.5 overflow-hidden rounded-full bg-danger-soft" aria-hidden><div className="h-full rounded-full bg-gradient-to-r from-danger to-primary" style={{ width: `${width}%` }} /></div>
      <p className="mt-1 text-2xs font-semibold text-danger-dark">{stock <= 0 ? "Sold out" : stock <= 12 ? `Almost gone! ${stock} left` : `${stock} left`}</p>
    </div>
  );
}

/** Counts down to a real deadline, then asks the server for fresh prices. */
export function Countdown({ endsAt, className, boxed }: { endsAt: string; className?: string; boxed?: boolean }) {
  const [left, setLeft] = useState<number | null>(null);
  const router = useRouter();
  const refreshed = useRef<string | null>(null);
  useEffect(() => {
    const end = new Date(endsAt).getTime();
    const tick = () => {
      const ms = Math.max(0, end - Date.now());
      setLeft(ms);
      if (ms === 0 && refreshed.current !== endsAt) {
        refreshed.current = endsAt;
        router.refresh();
      }
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [endsAt, router]);

  const s = Math.floor((left ?? 0) / 1000);
  const parts = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, "0"));
  if (left === 0) return <span className={className}>Ended</span>;
  return (
    <span role="timer" aria-label="Time left" className={cn("inline-flex items-center gap-0.5 font-bold tabular-nums", left === null && "invisible", className)}>
      {parts.map((p, i) => (
        <span key={i} className="inline-flex items-center gap-0.5">
          {i > 0 && <span aria-hidden>:</span>}
          <span className={boxed ? "rounded bg-ink px-1 py-0.5 text-white" : ""}>{p}</span>
        </span>
      ))}
    </span>
  );
}
