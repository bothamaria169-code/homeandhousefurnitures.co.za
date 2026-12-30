import type { Metadata } from "next";
import { ClipboardList } from "lucide-react";
import { EmptyState } from "@/components/ui/misc";
import { getShop } from "@/lib/shop";
import { CheckoutForm } from "@/components/checkout/checkout-form";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage({ searchParams }: { searchParams: { cancelled?: string; express?: string } }) {
  const { checkout } = getShop();
  if (checkout === "closed") return <div className="pt-6"><h1 className="sr-only">Checkout</h1><EmptyState icon={<ClipboardList />} title="Online payment isn't open yet" body="Send us your cart and our team will confirm stock, delivery and how to pay." cta="Send my cart" href="/quote?cart=1" /></div>;
  return <CheckoutForm live={checkout === "open"} cancelled={searchParams.cancelled ?? null} highlightExpress={searchParams.express === "1"} />;
}
