import type { Product, Variant } from "./types";

export const variantLabel = (v: Pick<Variant, "color" | "size" | "material">) =>
  [v.color, v.size, v.material].filter(Boolean).join(" / ") || "Standard";

/** The in-stock variant closest to the advertised price. */
export function defaultVariant(p: Product): Variant | undefined {
  const inStock = p.variants.filter((v) => v.stock > 0);
  return inStock.find((v) => v.price_delta === 0) ?? inStock[0] ?? p.variants[0];
}

/** CSS colours for swatches. Unknown names fall back to grey. */
export const swatches: Record<string, string> = {
  "Forest Green": "#2F5D50", Navy: "#27364F", Blush: "#E8B7B0", Cream: "#F1E8D8", "Stone Grey": "#A5A29C",
  Charcoal: "#3D3F43", Black: "#222222", White: "#FFFFFF", Mustard: "#D9A32B", Teal: "#1F7A7A",
  "Light Grey": "#CFCFCF", Natural: "#D9B98C", Walnut: "#6B4630", Sage: "#A3B18A", Cognac: "#9A4F22",
  "Rustic Oak": "#A9784B", Brass: "#C9A24B", Neutral: "#D8CBB8", Terracotta: "#C8694B", Red: "#D13B3B", Copper: "#C98A6B", Orange: "#F07F1E", Taupe: "#A79A8C",
};
