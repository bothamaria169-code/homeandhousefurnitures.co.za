import type { Metadata } from "next";
import { ProsePage } from "@/components/layout/prose";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "About us", description: "Why we sell good furniture at small prices." };
export default function Page() {
  return (
    <ProsePage title="About us" intro="Good furniture shouldn't cost a month's rent." sections={[
      ["What we do", `${site.name} supplies furniture for homes, offices and industrial sites. We deliver, or you can collect. Whatever suits you.`],
      ["Quotes", "Need several pieces, a full fit-out or something specific? Ask for a quote and our team will price it for you."],
      ["How our deals work", "Flash sales have a real end time and real stock numbers. When the timer runs out, the price goes back up. When we say four are left, four are left."],
      ["If something is wrong", "Tell us and we will put it right. Our returns policy explains how."],
    ]} />
  );
}
