import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

/** 6499 -> "R6,499", 584.1 -> "R584.10". Written by hand because browsers and Node format en-ZA differently. */
export function money(n: number): string {
  const [whole = "0", cents = "00"] = Math.abs(n).toFixed(2).split(".");
  return `${n < 0 ? "-" : ""}R${whole.replace(/\B(?=(\d{3})+$)/g, ",")}${cents === "00" ? "" : `.${cents}`}`;
}

/** 2300 -> "2.3K" */
export function compact(n: number): string {
  if (n < 1000) return String(n);
  const k = n / 1000;
  return `${k >= 100 ? Math.floor(k) : Math.floor(k * 10) / 10}K`;
}

export const pct = (base: number, sale: number) =>
  base > 0 ? Math.max(0, Math.round((1 - sale / base) * 100)) : 0;

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Small deterministic hash, used for stable demo data (same on server and client). */
export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

const dayFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const fullFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
export const shortDate = (d: string | Date) => dayFmt.format(new Date(d));
export const fullDate = (d: string | Date) => fullFmt.format(new Date(d));

/** Delivery window such as "Dec 5 – Dec 9". */
export function deliveryWindow(from: Date | string, [min, max]: readonly [number, number]): string {
  const add = (n: number) => new Date(new Date(from).getTime() + n * 86_400_000);
  return `${shortDate(add(min))} – ${shortDate(add(max))}`;
}

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
/** Local calendar day, e.g. "2026-03-09". Used for once-per-day rewards. */
export function dayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
/** 082 123 4567 -> https://wa.me/27821234567 */
export const whatsappLink = (n: string) => `https://wa.me/${n.replace(/\D/g, "").replace(/^0/, "27")}`;
