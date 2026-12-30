import { NextResponse } from "next/server";
import { sendQuoteRequest } from "@/lib/email";
import { quoteSchema } from "@/lib/quote-schema";

/** Emails a quote request to the team.
 *  TODO(production): add a Cloudflare rate-limiting rule for /api/quote. */
export async function POST(req: Request) {
  const parsed = quoteSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check your details." }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ sent: true });
  try {
    if (await sendQuoteRequest(parsed.data)) return NextResponse.json({ sent: true });
    return NextResponse.json({ error: "Quote requests aren't switched on yet, so this wasn't sent. Please try again soon." }, { status: 503 });
  } catch (err) {
    console.error("POST /api/quote", err);
    return NextResponse.json({ error: "Your request didn't send. Please try again in a minute." }, { status: 502 });
  }
}
