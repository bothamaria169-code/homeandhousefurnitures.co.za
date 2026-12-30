import Link from "next/link";
import type { ReactNode } from "react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./product-card";

export function SectionHead({ title, href, children, linkText = "See all" }: { title: ReactNode; href?: string; children?: ReactNode; linkText?: string }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><h2 className="text-lg lg:text-xl">{title}</h2>{children}</div>
      {href && <Link href={href} className="flex min-h-11 shrink-0 items-center text-xs font-semibold text-primary-dark hover:underline">{linkText}</Link>}
    </div>
  );
}

/** Horizontal, swipeable product row. */
export function ProductRail({ title, products, href, flash, children }: { title: string; products: Product[]; href?: string; flash?: boolean; children?: ReactNode }) {
  if (!products.length) return null;
  return (
    <section aria-label={title}>
      <SectionHead title={title} {...(href ? { href } : {})}>{children}</SectionHead>
      <ul className="no-scrollbar -mx-3 flex snap-x gap-2 overflow-x-auto px-3 pb-2 lg:mx-0 lg:gap-3 lg:px-0">
        {products.map((p) => <li key={p.id} className="w-[42vw] max-w-[190px] shrink-0 snap-start sm:w-[180px]"><ProductCard product={p} flash={flash ?? false} /></li>)}
      </ul>
    </section>
  );
}
