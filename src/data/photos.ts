import type { CategorySlug } from "@/lib/types";

export const photoUrl = (id: string) => `https://images.unsplash.com/photo-${id}`;

/** One Unsplash photo id per category. Empty = the store draws an illustration. */
export const categoryPhotos: Record<CategorySlug, string> = {
  sofas: "1555041469-a586c61ea9bc",
  beds: "1617325247661-675ab4b64ae2",
  chairs: "1592078615290-033ee584e267",
  tables: "1533090481720-856c6e3c1fdc",
  storage: "1594620302200-9a762244a156",
  lighting: "1517991104123-1d56a6e81ed9",
  decor: "1612196808214-b8e1d6145a8c",
  outdoor: "1519710164239-da123dc03ef4",
  kids: "",
  office: "1518455027359-f3f8164ba6bd",
  industrial: "",
};
