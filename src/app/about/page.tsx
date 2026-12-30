import type { Metadata } from "next";
import { ProsePage } from "@/components/layout/prose";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "About us", description: "Why we sell good furniture at small prices." };
export default function Page() {
  return (
    <ProsePage title="About us" intro="Good furniture shouldn't cost a month's rent." sections={[
      ["What we do", `${site.name} brings sofas, beds, tables and decor to your door at 20 to 70% off. We keep prices low by selling online only and shipping flat-packed.`],
      ["How our deals work", "Flash sales have a real end time and real stock numbers. When the timer runs out, the price goes back up. When we say four are left, four are left."],
      ["Our promise", "If something arrives damaged, late or not as described, you get your money back. Returns are free for 30 days."],
    ]} />
  );
}
