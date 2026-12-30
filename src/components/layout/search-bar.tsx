"use client";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ProductImage } from "@/components/product/product-image";
import { categorySlug } from "@/data/categories";
import { fetchProducts } from "@/lib/api";
import { TRENDING } from "@/lib/site";
import type { Product } from "@/lib/types";
import { cn, money } from "@/lib/utils";

/** Search with trending terms and live suggestions, usable by keyboard. */
export function SearchBar() {
  const router = useRouter();
  const id = useId();
  const box = useRef<HTMLFormElement>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [hits, setHits] = useState<Product[]>([]);
  const [active, setActive] = useState(-1);
  const term = q.trim();

  useEffect(() => {
    if (term.length < 2) return setHits([]);
    const ctl = new AbortController();
    const t = setTimeout(() => {
      fetchProducts(new URLSearchParams({ q: term, limit: "6" }).toString(), ctl.signal).then((d) => setHits(d.items)).catch(() => undefined);
    }, 180);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [term]);

  const options = term.length < 2
    ? TRENDING.map((t) => ({ label: t, href: `/shop?q=${encodeURIComponent(t)}`, product: null as Product | null }))
    : hits.map((p) => ({ label: p.name, href: `/product/${p.slug}`, product: p as Product | null }));
  const go = (href: string) => { setOpen(false); setActive(-1); (document.activeElement as HTMLElement | null)?.blur(); router.push(href); };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const picked = options[active];
    if (picked) go(picked.href);
    else if (term) go(`/shop?q=${encodeURIComponent(term)}`);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") setOpen(false);
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && options.length) {
      e.preventDefault();
      setOpen(true);
      setActive((a) => (e.key === "ArrowDown" ? (a + 1) % options.length : (a <= 0 ? options.length : a) - 1));
    }
  };

  return (
    <form ref={box} onSubmit={submit} role="search" className="relative w-full" onBlur={(e) => { if (!box.current?.contains(e.relatedTarget)) setOpen(false); }}>
      <div className="flex h-11 items-center rounded-full border-2 border-primary bg-white pl-4">
        <input type="search" value={q} role="combobox" aria-expanded={open && options.length > 0} aria-controls={`${id}-list`} aria-autocomplete="list" aria-label="Search furniture"
          aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined} placeholder={`Try "${TRENDING[0]}"`} autoComplete="off" enterKeyHint="search"
          onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setActive(-1); setOpen(true); }} onKeyDown={onKey}
          className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink-muted sm:text-sm [&::-webkit-search-cancel-button]:hidden" />
        <button type="submit" aria-label="Search" className="grid h-10 w-14 place-items-center rounded-full bg-primary text-ink"><Search size={18} /></button>
      </div>
      {open && options.length > 0 && (
        <div className="absolute inset-x-0 top-full z-50 mt-1 overflow-hidden rounded-xl border border-line bg-white shadow-xl">
          {term.length < 2 && <p className="px-4 pt-3 text-xs font-bold">🔥 Trending now</p>}
          <ul id={`${id}-list`} role="listbox" aria-label="Suggestions" className={term.length < 2 ? "flex flex-wrap gap-2 p-3" : "py-1"}>
            {options.map((o, i) => (
              <li key={o.href} id={`${id}-${i}`} role="option" aria-selected={i === active} onMouseDown={(e) => e.preventDefault()} onClick={() => go(o.href)}
                className={cn("cursor-pointer", o.product ? "flex min-h-12 items-center gap-3 px-3 py-1.5 hover:bg-surface" : "rounded-full bg-surface px-3 py-2 text-xs hover:bg-primary-soft", i === active && "!bg-primary-soft")}>
                {o.product && <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md"><ProductImage src={o.product.images[0] ?? ""} alt="" category={categorySlug(o.product.category_id)} sizes="40px" /></span>}
                <span className="line-clamp-1 flex-1">{o.label}</span>
                {o.product && <span className="price text-danger-dark">{money(o.product.sale_price)}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}
