import { NextResponse } from "next/server";
import { z } from "zod";
import { emailSchema } from "@/lib/checkout-schema";
import { sendSupportMessage } from "@/lib/email";

const schema = z.object({
  email: emailSchema,
  topic: z.enum(["Order", "Delivery", "Return or refund", "Product", "Something else"]),
  message: z.string().trim().min(10).max(4000),
  /** Hidden field: people leave it empty, bots fill it in. */
  website: z.string().max(200).optional(),
});

/** Emails the shop. `sent: false` means email is not set up, so the form opens the shopper's own mail app.
 *  TODO(production): add a Cloudflare rate-limiting rule for /api/support. */
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please check your email and message." }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ sent: true });
  try {
    return NextResponse.json({ sent: await sendSupportMessage(parsed.data) });
  } catch (err) {
    console.error("POST /api/support", err);
    return NextResponse.json({ error: "Your message didn't send. Please try again in a minute." }, { status: 502 });
  }
}
