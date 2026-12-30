"use client";
import { Archive, Armchair, Baby, BedDouble, Briefcase, CalendarCheck, Factory, Flower2, Lamp, Sofa, Table2, Trees, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { FurnitureArt } from "@/components/product/furniture-art";
import { useShop } from "@/components/shop-context";
import { useUi } from "@/store/ui";

export const categoryIcons: Record<string, LucideIcon> = { Sofa, BedDouble, Armchair, Table2, Archive, Lamp, Flower2, Trees, Baby, Briefcase, Factory };

export function CategoryGrid() {
  const { categories } = useShop();
  return (
    <nav aria-label="Shop by category" className="rounded-xl bg-white p-2 lg:p-4">
      <ul className="grid grid-cols-4 gap-1 sm:grid-cols-6 lg:flex lg:justify-around">
        {categories.map((c) => (
          <li key={c.id}>
            <Link href={`/shop?category=${c.slug}`} className="group flex flex-col items-center gap-1.5 rounded-lg py-1.5 text-2xs font-semibold lg:text-xs">
              <span className="h-12 w-12 overflow-hidden rounded-full transition group-hover:scale-105 lg:h-[72px] lg:w-[72px]"><FurnitureArt category={c.slug} className="h-full w-full scale-110" /></span>
              {c.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function QuoteBanner() {
  return (
    <section aria-label="Get a quote" className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-ink p-5 text-white lg:p-7">
      <div className="min-w-0 flex-1 basis-64"><h2 className="text-xl lg:text-2xl">Home, office or industrial</h2><p className="mt-1 text-sm text-white/80">Furnishing a house, workshop, warehouse or whole building? Send us your list and our team will price it for you.</p></div>
      <Link href="/quote" className="flex min-h-12 items-center rounded-full bg-primary px-6 font-bold text-ink hover:brightness-95">Get a quote</Link>
    </section>
  );
}

export function GameStrip() {
  const open = useUi((s) => s.open);
  const { rewards } = useShop();
  const tile = "flex min-h-[84px] items-center gap-3 rounded-xl p-3 text-left transition hover:brightness-[1.03]";
  if (!rewards) return null;
  return (
    <section aria-label="Rewards" className="grid gap-2 sm:grid-cols-3 lg:gap-3">
      <button type="button" className={`${tile} bg-primary`} onClick={() => open("wheel")}>
        <svg viewBox="0 0 40 40" className="h-11 w-11 shrink-0 rounded-full border-2 border-ink" aria-hidden>{[0, 1, 2, 3, 4, 5, 6, 7].map((n) => <path key={n} d="M20 20V0A20 20 0 0 1 34.14 5.86Z" transform={`rotate(${n * 45} 20 20)`} fill={n % 2 ? "#FFD166" : "#fff"} />)}</svg>
        <span><b className="block font-display text-base leading-tight">Spin to win up to R200 off</b><span className="text-xs">One free spin a day</span></span>
      </button>
      <button type="button" className={`${tile} bg-accent`} onClick={() => open("checkin")}>
        <CalendarCheck size={36} className="shrink-0" aria-hidden />
        <span><b className="block font-display text-base leading-tight">Daily check-in</b><span className="text-xs">Claim today&apos;s coins</span></span>
      </button>
      <Link href="/referral" className={`${tile} bg-ink text-white`}>
        <Users size={36} className="shrink-0 text-accent" aria-hidden />
        <span><b className="block font-display text-base leading-tight">Invite friends, earn R200</b><span className="text-xs">You both get a reward</span></span>
      </Link>
    </section>
  );
}
