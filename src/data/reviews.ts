import type { Product, Review } from "@/lib/types";
import { hash } from "@/lib/utils";

/**
 * Invented sample reviews for the demo catalogue only.
 * TODO(production): never publish these. `npm run db:seed -- --clean` seeds the
 * store with zero reviews, ratings and sold counts, ready for real ones.
 */
const names = ["Jordan P.", "Amara O.", "Luis G.", "Priya S.", "Tess W.", "Marcus D.", "Hana K.", "Eli R.", "Sofia M.", "Noah B.", "Zoe C.", "Theo L."];
const pools: Record<3 | 4 | 5, [string, string][]> = {
  5: [
    ["Way better than I expected", "Honestly braced myself at this price, but it feels solid and looks just like the photos."],
    ["Guests keep asking about it", "Third person this month to ask where I got it. Setup was painless."],
    ["Would buy again", "Packaging was great, nothing scratched, and every screw was there. Very happy."],
    ["Perfect for a small space", "I measured twice and it fits perfectly. The room looks finished now."],
  ],
  4: [
    ["Great value, minor niggles", "Lovely piece. The instructions could be clearer, but I got there in the end."],
    ["Really nice, slightly darker colour", "A touch darker than on my screen, though I've ended up liking it more."],
    ["Solid buy", "Good quality for the money. Arrived a day later than the estimate."],
  ],
  3: [["It's fine", "Does the job. One panel had a small mark, and support sent a replacement."]],
};

export function buildReviews(product: Product, now = Date.now()): Review[] {
  const h = hash(product.id);
  const stars: (3 | 4 | 5)[] = product.rating >= 4.6 ? [5, 5, 4, 5, 5, 4, 5] : [5, 4, 5, 3, 5, 4, 5];
  return stars.map((rating, i) => {
    const pool = pools[rating];
    const [title, body] = pool[(h + i) % pool.length] ?? ["Great", "Very happy with it."];
    const photo = product.images[(i + 1) % product.images.length];
    return {
      id: `${product.id}_r${i + 1}`,
      product_id: product.id,
      user_id: null,
      author_name: names[(h + i * 5) % names.length] ?? "Customer",
      rating,
      title,
      body,
      images: i % 3 === 0 && photo ? [photo] : [],
      verified_purchase: i !== 5,
      created_at: new Date(now - (3 + i * 9 + (h % 7)) * 86_400_000).toISOString(),
    };
  });
}
