import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/admin-auth";
import { countInbox } from "@/lib/db";
export default function PanelLayout({ children }: { children: ReactNode }) {
  requireAdmin();
  return <><AdminNav waiting={countInbox()} /><main className="mx-auto max-w-4xl px-3 pb-16 lg:px-6">{children}</main></>;
}
