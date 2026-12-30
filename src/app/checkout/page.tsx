import type { Metadata } from "next";
import { getStripe } from "@/lib/stripe";
import { CheckoutForm } from "@/components/checkout/checkout-form";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function CheckoutPage({ searchParams }: { searchParams: { cancelled?: string; express?: string } }) {
  return <CheckoutForm live={getStripe() !== null} cancelled={searchParams.cancelled ?? null} highlightExpress={searchParams.express === "1"} />;
}
