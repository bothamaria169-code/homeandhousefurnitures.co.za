"use client";
import * as D from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const overlay = "fixed inset-0 z-50 bg-black/55 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0";

interface Props { open: boolean; onClose: () => void; title: string; description?: string; hideTitle?: boolean; children: ReactNode; className?: string }

/** Centred modal. Radix handles focus trapping, Escape and screen readers. */
export function Modal({ open, onClose, title, description, hideTitle, children, className }: Props) {
  return (
    <D.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <D.Portal>
        <D.Overlay className={overlay} />
        <D.Content {...(description ? {} : { "aria-describedby": undefined })} className={cn("fixed left-1/2 top-1/2 z-50 max-h-[92dvh] w-[calc(100vw-24px)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95", className)}>
          <D.Title className={hideTitle ? "sr-only" : "pr-10 text-xl"}>{title}</D.Title>
          {description && <D.Description className="mt-1 text-sm text-ink-muted">{description}</D.Description>}
          {children}
          <D.Close className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full bg-white/80 hover:bg-black/5" aria-label="Close"><X size={20} /></D.Close>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}

const sides = {
  right: "inset-y-0 right-0 h-full w-full max-w-md data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right",
  bottom: "inset-x-0 bottom-0 max-h-[88dvh] rounded-t-2xl data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom",
};
/** Slide-over panel. */
export function Sheet({ open, onClose, title, side = "right", children }: { open: boolean; onClose: () => void; title: ReactNode; side?: keyof typeof sides; children: ReactNode }) {
  return (
    <D.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <D.Portal>
        <D.Overlay className={overlay} />
        <D.Content aria-describedby={undefined} className={cn("fixed z-50 flex flex-col bg-white shadow-2xl duration-300 data-[state=open]:animate-in data-[state=closed]:animate-out", sides[side])}>
          <div className="flex items-center justify-between border-b border-line py-1 pl-4 pr-1">
            <D.Title className="text-base">{title}</D.Title>
            <D.Close className="grid h-11 w-11 place-items-center rounded-full hover:bg-black/5" aria-label="Close"><X size={20} /></D.Close>
          </div>
          {children}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
