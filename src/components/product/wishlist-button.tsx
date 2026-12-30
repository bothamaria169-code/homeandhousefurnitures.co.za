"use client";
import { m } from "framer-motion";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/store/hooks";
import { useUser } from "@/store/user";

export function WishlistButton({ id, name, className }: { id: string; name: string; className?: string }) {
  const ready = useHydrated();
  const saved = useUser((s) => s.wishlist.includes(id)) && ready;
  const toggle = useUser((s) => s.toggleWishlist);
  return (
    <m.button type="button" whileTap={{ scale: 0.8 }} aria-pressed={saved} aria-label={`Save ${name} to wishlist`}
      onClick={() => toast(toggle(id) ? "Saved to your wishlist" : "Removed from your wishlist")}
      className={cn("grid h-11 w-11 place-items-center", className)}>
      <span className="grid h-8 w-8 place-items-center rounded-full bg-white/95 shadow-sm">
        <Heart size={17} className={saved ? "fill-danger text-danger" : "text-ink"} aria-hidden />
      </span>
    </m.button>
  );
}
