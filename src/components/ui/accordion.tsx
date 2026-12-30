"use client";
import * as A from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

export function Accordion({ items, defaultOpen }: { items: { title: string; content: ReactNode }[]; defaultOpen?: string }) {
  return (
    <A.Root type="multiple" defaultValue={defaultOpen ? [defaultOpen] : []} className="divide-y divide-line">
      {items.map((it) => (
        <A.Item key={it.title} value={it.title}>
          <A.Header>
            <A.Trigger className="group flex min-h-12 w-full items-center justify-between gap-3 py-3 text-left font-sans text-sm font-semibold">
              {it.title}
              <ChevronDown size={18} className="shrink-0 transition group-data-[state=open]:rotate-180" aria-hidden />
            </A.Trigger>
          </A.Header>
          <A.Content className="pb-4 text-sm leading-relaxed text-ink-muted">{it.content}</A.Content>
        </A.Item>
      ))}
    </A.Root>
  );
}
