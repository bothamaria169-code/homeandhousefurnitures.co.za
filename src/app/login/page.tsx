import type { Metadata } from "next";
import { LoginForm } from "@/components/account/login-form";
export const metadata: Metadata = { title: "Sign in or create an account", robots: { index: false } };
export default function Page({ searchParams }: { searchParams: { error?: string } }) { return <LoginForm failed={Boolean(searchParams.error)} />; }
