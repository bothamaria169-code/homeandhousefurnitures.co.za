import type { Metadata } from "next";
import { QuoteForm } from "@/components/quote/quote-form";
import { PageTitle } from "@/components/ui/misc";
export const metadata: Metadata = { title: "Get a quote", description: "Tell us what you need for your home, office or industrial site and our team will send you a price." };
export default function Page({ searchParams }: { searchParams: { item?: string | string[]; cart?: string } }) {
  const item = typeof searchParams.item === "string" ? searchParams.item.slice(0, 200) : "";
  return <div className="mx-auto max-w-2xl"><PageTitle title="Get a quote" sub="Home, office or industrial. Tell us what you need and our team will reply with a price. It's free, with no obligation." /><QuoteForm item={item} fromCart={searchParams.cart === "1"} /></div>;
}
