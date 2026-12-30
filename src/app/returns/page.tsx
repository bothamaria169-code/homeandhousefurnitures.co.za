import type { Metadata } from "next";
import { ProsePage } from "@/components/layout/prose";

// TODO(production): starter text only. Have a lawyer adapt it to your company and country.
export const metadata: Metadata = { title: "Returns policy", description: "Free returns within 30 days." };
export default function Page() {
  return (
    <ProsePage title="Returns policy" intro="Changed your mind? You have 30 days." sections={[
      ["Free for 30 days", "Send back anything unused, in its original packaging, within 30 days of delivery. We cover the return shipping."],
      ["How to start", "Message support with your order number. We'll email a label or book a pickup for large items."],
      ["Refunds", "We refund your original payment method within 5 business days of getting the item back."],
      ["Damaged or wrong items", "Send a photo within 7 days of delivery. We'll replace it or refund you, whichever you prefer."],
    ]} />
  );
}
