"use client";
import { toast } from "sonner";
import type { Product, Variant } from "@/lib/types";
import { MAX_QTY } from "@/lib/site";
import { defaultVariant, variantLabel } from "@/lib/variants";
import { useCart } from "@/store/cart";
import { useUi } from "@/store/ui";

/** Adds to the cart and always tells the shopper what happened. Returns true if something was added. */
export function useAddToCart() {
  const add = useCart((s) => s.add);
  const open = useUi((s) => s.open);
  return (product: Product, variant: Variant | undefined = defaultVariant(product), qty = 1): boolean => {
    if (!variant || variant.stock === 0) {
      toast.error("Sorry, that one just sold out.");
      return false;
    }
    const added = add(product, variant, qty);
    if (added === 0) {
      toast.error(variant.stock < MAX_QTY ? `You already have all ${variant.stock} we have left.` : `You can buy up to ${MAX_QTY} of each item.`);
      return false;
    }
    toast.success(added < qty ? `Added ${added}. That's all we have left!` : "Added to your cart", {
      description: `${product.name} · ${variantLabel(variant)}`,
      action: { label: "View cart", onClick: () => open("cart") },
    });
    return true;
  };
}
