"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/misc";
import type { InboxItem } from "@/lib/shop-types";
import { whatsappLink } from "@/lib/utils";
import { sendJson } from "./send";

const when = new Intl.DateTimeFormat("en-ZA", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Johannesburg" });

export function InboxList({ items }: { items: InboxItem[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const run = async (id: string, job: () => Promise<unknown>) => {
    setBusy(id);
    try { await job(); router.refresh(); } catch (e) { toast.error(e instanceof Error ? e.message : "That didn't work."); }
    setBusy(null);
  };
  if (!items.length) return <Card><p>Nothing here yet. Quote requests and messages from your website will show up here.</p></Card>;
  return (
    <ul className="space-y-3">{items.map((i) => (
      <li key={i.id}><Card className={i.done ? "opacity-75" : ""}>
        <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-base">{i.kind === "quote" ? "Quote request" : "Message"}{i.name && ` from ${i.name}`}</h2><time dateTime={i.createdAt} className="text-xs text-ink-muted" suppressHydrationWarning>{when.format(new Date(i.createdAt))}</time></div>
        <p className="my-2 whitespace-pre-wrap break-words">{i.body}</p>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="sm"><a href={`mailto:${encodeURIComponent(i.email)}?subject=${encodeURIComponent("Home and House Furnitures: your request")}`}>Email {i.email}</a></Button>
          {i.phone && <><Button asChild size="sm" variant="outline"><a href={`tel:${i.phone.replace(/[^\d+]/g, "")}`}>Call {i.phone}</a></Button><Button asChild size="sm" variant="outline"><a href={whatsappLink(i.phone)} target="_blank" rel="noopener noreferrer">WhatsApp</a></Button></>}
          <Button size="sm" variant="outline" disabled={busy === i.id} onClick={() => void run(i.id, () => sendJson(`/api/admin/inbox/${i.id}`, "PATCH", { done: !i.done }))}>{i.done ? "Mark as waiting" : "Mark as done"}</Button>
          <Button size="sm" variant="ghost" disabled={busy === i.id} onClick={() => { if (window.confirm("Delete this for good?")) void run(i.id, () => sendJson(`/api/admin/inbox/${i.id}`, "DELETE")); }}>Delete</Button>
        </div>
      </Card></li>
    ))}</ul>
  );
}
