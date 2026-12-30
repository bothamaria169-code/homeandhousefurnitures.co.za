/** Confirms that every Unsplash photo used by the catalogue still loads. */
import { categories } from "../src/data/categories";
import { buildProducts } from "../src/data/products";

async function main() {
  const urls = Array.from(new Set([...categories.map((c) => c.image), ...buildProducts().flatMap((p) => p.images)].filter(Boolean)));
  const results = await Promise.all(urls.map(async (url) => ({ url, status: await fetch(`${url}?w=40`).then((r) => r.status, () => 0) })));
  const bad = results.filter((r) => r.status !== 200);
  bad.forEach((r) => console.log(`FAIL ${r.status || "no connection"} ${r.url}`));
  console.log(`${results.length - bad.length}/${results.length} photos OK`);
  process.exit(bad.length ? 1 : 0);
}
void main();
