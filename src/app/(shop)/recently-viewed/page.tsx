import { Eye } from "lucide-react";
import type { Metadata } from "next";
import { SavedGrid } from "@/components/product/products-by-id";
import { EmptyState, PageTitle } from "@/components/ui/misc";
export const metadata: Metadata = { title: "Recently viewed", robots: { index: false } };
export default function Page() { return <><PageTitle title="Recently viewed" /><SavedGrid list="recent" empty={<EmptyState icon={<Eye />} title="Nothing here yet" body="Products you look at show up here, so you can find them again." cta="Start browsing" href="/shop" />} /></>; }
