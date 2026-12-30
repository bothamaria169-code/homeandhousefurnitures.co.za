import { NextResponse } from "next/server";
import { z } from "zod";
import { emailSchema } from "@/lib/checkout-schema";
import { sendSupportMessage } from "@/lib/email";
import { receive, TOO_MANY } from "@/lib/receive";

const schema = z.object({
  email: emailSchema,
  topic: z.enum(["Order", "Delivery", "Return or refund", "Product", "Something else"]),
  message: z.string().trim().min(10).max(4000),
  /** Hidden field: people leave it empty, bots fill it in. */
  website: z.string().max(200).optional(),
});

/** Saves a message for the team and emails it. */
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please check your email and message." }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ sent: true });
  try {
    const m = parsed.data;
    const ok = await receive(req, "message", { name: "", email: m.email, phone: "", body: `${m.topic}\n${m.message}` }, () => sendSupportMessage(m));
    return ok ? NextResponse.json({ sent: true }) : NextResponse.json({ error: TOO_MANY }, { status: 429 });
  } catch (err) {
    console.error("POST /api/support", err);
    return NextResponse.json({ error: "Your message didn't send. Please try again in a minute." }, { status: 502 });
  }
}
