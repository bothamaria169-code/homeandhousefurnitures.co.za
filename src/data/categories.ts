import type { Category, CategorySlug } from "@/lib/types";
import { categoryPhotos, photoUrl } from "./photos";

const make = (slug: CategorySlug, name: string, icon: string): Category => ({
  id: `cat_${slug}`,
  name,
  slug,
  icon,
  image: categoryPhotos[slug] ? photoUrl(categoryPhotos[slug]) : "",
});

export const categories: Category[] = [
  make("sofas", "Sofas", "Sofa"),
  make("beds", "Beds", "BedDouble"),
  make("chairs", "Chairs", "Armchair"),
  make("tables", "Tables", "Table2"),
  make("storage", "Storage", "Archive"),
  make("lighting", "Lighting", "Lamp"),
  make("decor", "Decor", "Flower2"),
  make("outdoor", "Outdoor", "Trees"),
  make("kids", "Kids", "Baby"),
  make("office", "Office", "Briefcase"),
  make("industrial", "Industrial", "Factory"),
];

export const categorySlug = (categoryId: string) => categoryId.replace(/^cat_/, "") as CategorySlug;
