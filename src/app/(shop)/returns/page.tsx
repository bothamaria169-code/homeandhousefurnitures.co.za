import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageTitle } from "@/components/ui/misc";
import { getShop } from "@/lib/shop";

export const metadata: Metadata = { title: "Returns policy", description: "How returns and refunds work." };
/** The text comes from Admin > Settings. */
export default function Page() {
  const { returnsPolicy } = getShop();
  return (
    <article className="mx-auto max-w-3xl">
      <PageTitle title="Returns policy" />
      <Card className="space-y-4 p-5 text-[15px] leading-relaxed text-ink-muted lg:p-8">
        {returnsPolicy ? <p className="whitespace-pre-line">{returnsPolicy}</p> : <p>Our returns policy is being finalised and will be here before anything goes on sale.</p>}
        <p>Questions about a return? <Link href="/support" className="font-semibold underline">Contact us</Link>.</p>
      </Card>
    </article>
  );
}
