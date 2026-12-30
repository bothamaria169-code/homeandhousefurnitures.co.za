"use client";
import { ExternalLink, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { sendJson } from "./send";

export function AdminNav({ waiting }: { waiting: number }) {
  const path = usePathname();
  const items = [["/admin", "Home"], ["/admin/products", "Products"], ["/admin/inbox", "Inbox"], ["/admin/settings", "Settings"]] as const;
  const out = async () => { await sendJson("/api/admin/logout", "POST").catch(() => undefined); window.location.assign("/admin/login"); };
  return (
    <header className="sticky top-0 z-40 bg-ink text-white">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-2 px-3 lg:px-6">
        <nav aria-label="Admin" className="no-scrollbar -mx-1 flex flex-1 overflow-x-auto">{items.map(([href, label]) => {
          const on = href === "/admin" ? path === href : path.startsWith(href);
          return <Link key={href} href={href} aria-current={on ? "page" : undefined} className={cn("flex min-h-12 items-center gap-1 px-2 text-[13px] font-semibold sm:gap-1.5 sm:px-3 sm:text-sm", on ? "text-accent" : "text-white/80 hover:text-white")}>{label}{href === "/admin/inbox" && waiting > 0 && <span className="rounded-full bg-primary px-1.5 text-2xs font-bold text-ink">{waiting}</span>}</Link>;
        })}</nav>
        <a href="/" target="_blank" rel="noopener" aria-label="View the store" className="grid h-12 w-9 place-items-center sm:w-11 text-white/80 hover:text-white"><ExternalLink size={18} /></a>
        <button type="button" onClick={() => void out()} aria-label="Sign out" className="grid h-12 w-9 place-items-center sm:w-11 text-white/80 hover:text-white"><LogOut size={18} /></button>
      </div>
    </header>
  );
}
