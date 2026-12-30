import type { Metadata } from "next";
import { ProsePage } from "@/components/layout/prose";
import { getShop } from "@/lib/shop";

// TODO(production): starter text only. Have a lawyer adapt it to your company and country.
export const metadata: Metadata = { title: "Terms of service", description: "The rules for using our store." };
export default function Page() {
  return (
    <ProsePage title="Terms of service" intro="The short version: be fair to us and we'll be fair to you." sections={[
      ["Orders", "An order is accepted once payment is confirmed. If an item sells out before we can ship it, we refund you in full."],
      ["Prices and offers", "Prices are in South African rand. Flash prices apply until the timer ends. We charge the total shown at checkout and never more."],
      ["Coupons and coins", "One coupon per order, each used once, within its dates and minimum spend. Coins and coupons have no cash value."],
      ["Accounts", "Keep your sign-in details safe. We may close accounts that abuse rewards or place fraudulent orders."],
      ["Contact", `Questions about these terms? Email ${getShop().email}.`],
    ]} />
  );
}
