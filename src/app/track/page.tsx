import type { Metadata } from "next";
import { TrackForm } from "@/components/account/track-form";
import { PageTitle } from "@/components/ui/misc";
export const metadata: Metadata = { title: "Track your order", description: "See where your order is with your order number and email." };
export default function Page() { return <div className="mx-auto max-w-2xl"><PageTitle title="Track your order" sub="Your order number starts with CB- and is in your confirmation." /><TrackForm /></div>; }
