import { NextResponse } from "next/server";
import { quoteLines, sendQuoteRequest } from "@/lib/email";
import { quoteSchema } from "@/lib/quote-schema";
import { receive, TOO_MANY } from "@/lib/receive";

/** Saves a quote request for the team and emails it. */
export async function POST(req: Request) {
  const parsed = quoteSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check your details." }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ sent: true });
  try {
    const q = parsed.data;
    const body = quoteLines(q).filter(([k]) => !["Name", "Email", "Phone"].includes(k)).map(([k, v]) => `${k}: ${v}`).join("\n");
    const ok = await receive(req, "quote", { name: q.name, email: q.email, phone: q.phone, body }, () => sendQuoteRequest(q));
    return ok ? NextResponse.json({ sent: true }) : NextResponse.json({ error: TOO_MANY }, { status: 429 });
  } catch (err) {
    console.error("POST /api/quote", err);
    return NextResponse.json({ error: "Your request didn't send. Please try again in a minute." }, { status: 502 });
  }
}
