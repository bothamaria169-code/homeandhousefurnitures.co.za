import type { Metadata } from "next";
import { ProsePage } from "@/components/layout/prose";
import { site } from "@/lib/site";

// TODO(production): starter text only. Have a lawyer adapt it to your company and country.
export const metadata: Metadata = { title: "Privacy policy", description: "What we collect and why." };
export default function Page() {
  return (
    <ProsePage title="Privacy policy" intro="We collect what we need to deliver your order, and we don't sell it." sections={[
      ["What we collect", "Your name, email, phone and address when you order, and your email when you make an account. Stripe handles your card details; we never see them."],
      ["What stays on your device", "Your cart, wishlist, recently viewed items, coins and coupons are stored in your browser. Clearing site data removes them."],
      ["Who we share it with", "Our payment provider, our delivery partners and our hosting provider, only so they can do their part of your order."],
      ["Your choices", `Ask for a copy of your data, or ask us to delete it, any time at ${site.supportEmail}.`],
    ]} />
  );
}
