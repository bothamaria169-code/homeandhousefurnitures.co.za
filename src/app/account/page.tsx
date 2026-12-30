import type { Metadata } from "next";
import { AccountView } from "@/components/account/account-view";
export const metadata: Metadata = { title: "Your account", robots: { index: false } };
export default function Page({ searchParams }: { searchParams: { tab?: string } }) { return <AccountView tab={searchParams.tab ?? "orders"} />; }
