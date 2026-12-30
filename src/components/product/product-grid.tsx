"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/misc";
import { fetchProducts } from "@/lib/api";
import type { ProductPage } from "@/lib/types";
import { ProductCard } from "./product-card";

export const gridClass = "grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-3 xl:grid-cols-6";

export function GridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className={gridClass} role="status" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-xl bg-white">
          <Skeleton className="aspect-square rounded-none" />
          <div className="space-y-2 p-2"><Skeleton className="h-4 w-full" /><Skeleton className="h-3 w-2/3" /><Skeleton className="h-6 w-1/2" /></div>
        </div>
      ))}
    </div>
  );
}

/** Infinite grid. Page one is server-rendered; give it a `key` so new filters start fresh. */
export function ProductGrid({ initial, query, priority = 0 }: { initial: ProductPage; query: string; priority?: number }) {
  const [items, setItems] = useState(initial.items);
  const [next, setNext] = useState(initial.nextPage);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);
  const sentinel = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    if (next === null || busy.current) return;
    busy.current = true;
    setError(null);
    try {
      const params = new URLSearchParams(query);
      params.set("page", String(next));
      const page = await fetchProducts(params.toString());
      setItems((cur) => [...cur, ...page.items.filter((p) => !cur.some((c) => c.id === p.id))]);
      setNext(page.nextPage);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load more.");
    } finally {
      busy.current = false;
    }
  }, [next, query]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || next === null || error) return;
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && void load(), { rootMargin: "600px" });
    io.observe(el);
    return () => io.disconnect();
  }, [load, next, error]);

  return (
    <>
      <div className={gridClass}>{items.map((p, i) => <ProductCard key={p.id} product={p} priority={i < priority} />)}</div>
      {next !== null && !error && <div ref={sentinel} className="mt-2 lg:mt-3"><GridSkeleton count={6} /></div>}
      {error && <div role="alert" className="py-8 text-center"><p className="mb-3 text-ink-muted">{error}</p><Button variant="outline" onClick={() => void load()}>Try again</Button></div>}
      {next === null && items.length > 12 && <p className="py-6 text-center text-xs text-ink-muted">That&apos;s every deal. You made it to the bottom!</p>}
    </>
  );
}
