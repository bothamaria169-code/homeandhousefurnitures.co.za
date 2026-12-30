import type { Metadata } from "next";
import { OrderConfirmation } from "@/components/checkout/confirmation";
export const metadata: Metadata = { title: "Order confirmed", robots: { index: false } };
export default function Page({ searchParams }: { searchParams: { order?: string; session_id?: string } }) {
  return <OrderConfirmation orderNumber={searchParams.order ?? ""} sessionId={searchParams.session_id ?? null} />;
}
