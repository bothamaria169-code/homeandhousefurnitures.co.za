"use client";
import { useEffect, useState, type ReactNode } from "react";
import { fetchByIds } from "@/lib/api";
import type { Product } from "@/lib/types";
import { useHydrated } from "@/store/hooks";
import { useUser } from "@/store/user";
import { ProductCard } from "./product-card";
import { gridClass, GridSkeleton } from "./product-grid";
import { ProductRail } from "./product-rail";

function useSaved(list: "wishlist" | "recent", exclude?: string) {
  const ready = useHydrated();
  const ids = useUser((s) => s[list]);
  const wanted = ids.filter((id) => id !== exclude);
  const key = wanted.join(",");
  const [data, setData] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!ready) return;
    const ctl = new AbortController();
    fetchByIds(key ? key.split(",") : [], ctl.signal).then(setData).catch((e: unknown) => {
      if (!ctl.signal.aborted) setError(e instanceof Error ? e.message : "Could not load products.");
    });
    return () => ctl.abort();
  }, [ready, key]);
  // Filter by current ids so un-hearting removes a card immediately.
  return { items: data?.filter((p) => wanted.includes(p.id)) ?? null, error };
}

export function SavedGrid({ list, empty }: { list: "wishlist" | "recent"; empty: ReactNode }) {
  const { items, error } = useSaved(list);
  if (error) return <p role="alert" className="rounded-xl bg-white p-6 text-center">{error}</p>;
  if (!items) return <GridSkeleton count={6} />;
  if (!items.length) return <>{empty}</>;
  return <div className={gridClass}>{items.map((p) => <ProductCard key={p.id} product={p} />)}</div>;
}

export function RecentRail({ exclude }: { exclude?: string }) {
  const { items } = useSaved("recent", exclude);
  return items?.length ? <ProductRail title="Recently viewed" products={items.slice(0, 12)} href="/recently-viewed" /> : null;
}

/** Records a product page visit. */
export function TrackView({ id }: { id: string }) {
  const viewed = useUser((s) => s.viewed);
  useEffect(() => viewed(id), [id, viewed]);
  return null;
}
