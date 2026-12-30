import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getShop } from "@/lib/shop";
import { Referral } from "@/components/rewards/referral";
export const metadata: Metadata = { title: "Invite friends, earn R200 each", description: "Share your link. When a friend places their first order, you both get R200." };
export default function Page() { if (!getShop().rewards) notFound(); return <Referral />; }
