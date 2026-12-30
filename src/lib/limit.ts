import "server-only";
const holder = globalThis as unknown as { hits?: Map<string, number[]> };
const hits: Map<string, number[]> = (holder.hits ??= new Map());
const recent = (key: string, ms: number) => (hits.get(key) ?? []).filter((t) => t > Date.now() - ms);

/** Visitor's address. Cloudflare sets this header, and the site is only reachable through Cloudflare. */
export const visitorIp = (req: Request) => req.headers.get("cf-connecting-ip") ?? "local";
export const tooMany = (key: string, max: number, ms: number) => recent(key, ms).length >= max;
export function countHit(key: string, ms: number): void {
  if (hits.size > 10_000) hits.clear();
  hits.set(key, [...recent(key, ms), Date.now()]);
}
export const clearHits = (key: string) => void hits.delete(key);
