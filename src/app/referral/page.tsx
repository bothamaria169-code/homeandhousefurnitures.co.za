import type { Metadata } from "next";
import { Referral } from "@/components/rewards/referral";
export const metadata: Metadata = { title: "Invite friends, earn $10 each", description: "Share your link. When a friend places their first order, you both get $10." };
export default function Page() { return <Referral />; }
