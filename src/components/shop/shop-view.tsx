"use client";
import { ArrowUpDown, SearchX, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { ProductGrid } from "@/components/product/product-grid";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/misc";
import { categories } from "@/data/categories";
import { parseQuery, sortOptions } from "@/lib/query";
import type { ProductPage } from "@/lib/types";
import { cn } from "@/lib/utils";

const priceBands: [string, string | null, string | null][] = [["Under R1,000", null, "1000"], ["R1,000 to R2,500", "1000", "2500"], ["R2,500 to R5,000", "2500", "5000"], ["R5,000+", "5000", null]];

/** Filters live in the URL, so any view can be shared, bookmarked or reached with Back. */
export function ShopView({ initial, search }: { initial: ProductPage; search: string }) {
  const router = useRouter();
  const path = usePathname();
  const [pending, start] = useTransition();
  const [sheet, setSheet] = useState<"filter" | "sort" | null>(null);
  const sp = new URLSearchParams(search);
  const q = parseQuery(sp);

  const set = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(search);
    for (const [k, v] of Object.entries(changes)) {
      if (v === null) next.delete(k);
      else next.set(k, v);
    }
    start(() => router.push(`${path}${next.size ? `?${next}` : ""}`, { scroll: false }));
  };
  const filterKeys = ["min", "max", "rating", "ship", "flash", "best"];
  const count = [q.min ?? q.max, q.rating, q.freeShipping || undefined, q.flash || undefined, q.bestSeller || undefined].filter((x) => x !== undefined).length;
  const clear = () => set(Object.fromEntries([...filterKeys, "category", "q"].map((k) => [k, null])));
  const chip = (on: boolean) => cn("min-h-9 shrink-0 rounded-full border px-3 text-xs font-semibold transition", on ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink");

  const customPrice = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const read = (k: string) => { const v = String(f.get(k) ?? "").trim(); return v && Number(v) >= 0 ? v : null; };
    let [min, max] = [read("min"), read("max")];
    if (min && max && Number(min) > Number(max)) [min, max] = [max, min];
    set({ min, max });
  };
  const priceForm = (
    <form key={`${q.min}-${q.max}`} onSubmit={customPrice} className="flex items-center gap-1.5" aria-label="Custom price range">
      {(["min", "max"] as const).map((k) => <input key={k} name={k} type="number" min={0} inputMode="numeric" defaultValue={q[k] ?? ""} placeholder={k === "min" ? "R Min" : "R Max"} aria-label={k === "min" ? "Lowest price" : "Highest price"} className="h-9 w-[84px] rounded-full border border-[#8A8A8A] px-3 text-base sm:text-xs" />)}
      <Button type="submit" size="sm" variant="outline">Go</Button>
    </form>
  );
  const toggles = (
    <>
      <button type="button" aria-pressed={q.freeShipping} className={chip(Boolean(q.freeShipping))} onClick={() => set({ ship: q.freeShipping ? null : "free" })}>Free shipping</button>
      <button type="button" aria-pressed={q.flash} className={chip(Boolean(q.flash))} onClick={() => set({ flash: q.flash ? null : "1" })}>⚡ Flash sale</button>
    </>
  );
  const ratings = [4.5, 4.7].map((r) => <button key={r} type="button" aria-pressed={q.rating === r} className={chip(q.rating === r)} onClick={() => set({ rating: q.rating === r ? null : String(r) })}>{r}★ and up</button>);
  const prices = priceBands.map(([label, min, max]) => {
    const on = sp.get("min") === min && sp.get("max") === max;
    return <button key={label} type="button" aria-pressed={on} className={chip(on)} onClick={() => set(on ? { min: null, max: null } : { min, max })}>{label}</button>;
  });

  return (
    <>
      <div className="sticky top-[105px] z-30 -mx-3 bg-surface/95 px-3 py-2 backdrop-blur lg:top-[97px] lg:-mx-6 lg:px-6">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto" role="group" aria-label="Category">
          <button type="button" aria-pressed={!q.category} className={chip(!q.category)} onClick={() => set({ category: null })}>All</button>
          {categories.map((c) => <button key={c.id} type="button" aria-pressed={q.category === c.slug} className={chip(q.category === c.slug)} onClick={() => set({ category: q.category === c.slug ? null : c.slug })}>{c.name}</button>)}
        </div>
        <div className="mt-2 hidden flex-wrap items-center gap-1.5 lg:flex">
          {prices}{priceForm}<span className="mx-1 h-5 w-px bg-line" />{ratings}{toggles}
          <label className="ml-auto flex items-center gap-2 text-xs font-semibold">Sort
            <select value={q.sort ?? "best"} onChange={(e) => set({ sort: e.target.value === "best" ? null : e.target.value })} className="h-9 rounded-full border border-[#8A8A8A] bg-white px-3">{sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
          </label>
        </div>
      </div>
      <div className="mb-2 flex min-h-9 items-center justify-between text-xs text-ink-muted">
        <p role="status">{initial.total} {initial.total === 1 ? "deal" : "deals"}{q.q && <> for “{q.q}”</>}</p>
        {(count > 0 || q.q) && <button type="button" onClick={clear} className="flex min-h-9 items-center gap-1 font-semibold text-primary-dark hover:underline"><X size={13} aria-hidden />Clear all</button>}
      </div>
      <div className={cn("transition-opacity", pending && "opacity-50")} aria-busy={pending}>
        {initial.total === 0
          ? <EmptyState icon={<SearchX />} title="No matches this time" body="Try fewer filters or a different word. Meanwhile, the flash sale is still on." cta="See flash deals" href="/shop?flash=1" />
          : <ProductGrid key={search} initial={initial} query={search} priority={4} />}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 flex divide-x divide-line border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        <button type="button" onClick={() => setSheet("sort")} className="flex min-h-14 flex-1 items-center justify-center gap-2 font-bold"><ArrowUpDown size={17} aria-hidden />Sort</button>
        <button type="button" onClick={() => setSheet("filter")} className="flex min-h-14 flex-1 items-center justify-center gap-2 font-bold"><SlidersHorizontal size={17} aria-hidden />Filter{count > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary text-2xs">{count}</span>}</button>
      </div>
      <Sheet side="bottom" open={sheet === "sort"} onClose={() => setSheet(null)} title="Sort by">
        <ul className="p-2 pb-6">{sortOptions.map((o) => <li key={o.value}><button type="button" aria-pressed={(q.sort ?? "best") === o.value} onClick={() => { set({ sort: o.value === "best" ? null : o.value }); setSheet(null); }} className={cn("min-h-12 w-full rounded-lg px-4 text-left", (q.sort ?? "best") === o.value && "bg-primary-soft font-bold text-primary-dark")}>{o.label}</button></li>)}</ul>
      </Sheet>
      <Sheet side="bottom" open={sheet === "filter"} onClose={() => setSheet(null)} title="Filter">
        <div className="space-y-5 overflow-y-auto p-4 [&_h3]:mb-2 [&_h3]:text-sm">
          <div><h3>Price</h3><div className="mb-3 flex flex-wrap gap-2">{prices}</div>{priceForm}</div>
          <div><h3>Rating</h3><div className="flex gap-2">{ratings}</div></div>
          <div><h3>Offers</h3><div className="flex gap-2">{toggles}</div></div>
        </div>
        <div className="flex gap-2 border-t border-line p-4"><Button variant="outline" className="flex-1" onClick={() => set(Object.fromEntries(filterKeys.map((k) => [k, null])))}>Clear</Button><Button className="flex-[2]" onClick={() => setSheet(null)}>Show {initial.total} deals</Button></div>
      </Sheet>
    </>
  );
}
