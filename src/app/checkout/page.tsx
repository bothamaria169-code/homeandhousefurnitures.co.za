import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout/checkout-form";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function CheckoutPage({ searchParams }: { searchParams: { cancelled?: string; express?: string } }) {
  return <CheckoutForm live={Boolean(process.env.STRIPE_SECRET_KEY)} cancelled={searchParams.cancelled ?? null} highlightExpress={searchParams.express === "1"} />;
}
