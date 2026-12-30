import type { ProductQuery, SortKey } from "./types";

export const sortOptions: { value: SortKey; label: string }[] = [
  { value: "best", label: "Best match" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "sold", label: "Most sold" },
  { value: "discount", label: "Biggest discount" },
  { value: "new", label: "Newest" },
];

/** URL search params -> typed query. Bad values are ignored, never thrown. */
export function parseQuery(sp: URLSearchParams): ProductQuery {
  const num = (k: string) => {
    const raw = sp.get(k);
    const n = raw ? Number(raw) : NaN;
    return Number.isFinite(n) && n >= 0 ? n : undefined;
  };
  const sort = sortOptions.find((o) => o.value === sp.get("sort"))?.value;
  return {
    q: sp.get("q")?.slice(0, 80) || undefined,
    category: sp.get("category") || undefined,
    min: num("min"),
    max: num("max"),
    rating: num("rating"),
    freeShipping: sp.get("ship") === "free",
    flash: sp.get("flash") === "1",
    bestSeller: sp.get("best") === "1",
    sort,
    page: Math.floor(num("page") ?? 1),
    limit: Math.floor(num("limit") ?? 12),
  };
}
