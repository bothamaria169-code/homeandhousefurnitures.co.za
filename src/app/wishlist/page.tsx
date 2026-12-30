import { Heart } from "lucide-react";
import type { Metadata } from "next";
import { SavedGrid } from "@/components/product/products-by-id";
import { EmptyState, PageTitle } from "@/components/ui/misc";
export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };
export default function Page() { return <><PageTitle title="Wishlist" /><SavedGrid list="wishlist" empty={<EmptyState icon={<Heart />} title="Your wishlist is empty" body="Tap the heart on anything you like and it'll wait for you here." cta="Find something you love" href="/shop" />} /></>; }
