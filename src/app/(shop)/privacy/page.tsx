import type { Metadata } from "next";
import { ProsePage } from "@/components/layout/prose";
import { getShop } from "@/lib/shop";

// TODO(production): starter text only. Have a lawyer adapt it to your company and country.
export const metadata: Metadata = { title: "Privacy policy", description: "What we collect and why." };
export default function Page() {
  return (
    <ProsePage title="Privacy policy" intro="We collect what we need to deliver your order, and we don't sell it." sections={[
      ["What we collect", "Your name, email, phone and address when you order, and what you type into the quote and contact forms. If you pay by card, our payment provider handles your card details and we never see them."],
      ["What stays on your device", "Your cart, wishlist, recently viewed items, coins and coupons are stored in your browser. Clearing site data removes them."],
      ["Who we share it with", "Our payment provider, our delivery partners and our hosting provider, only so they can do their part of your order."],
      ["Your choices", `Ask for a copy of your data, or ask us to delete it, any time at ${getShop().email}.`],
    ]} />
  );
}
