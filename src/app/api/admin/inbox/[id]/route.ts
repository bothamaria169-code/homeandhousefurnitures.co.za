import { NextResponse } from "next/server";
import { adminGuard } from "@/lib/admin-auth";
import { deleteInbox, setInboxDone } from "@/lib/db";

type Ctx = { params: { id: string } };
const reply = (found: boolean) => found ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "That message no longer exists." }, { status: 404 });

export async function PATCH(req: Request, { params }: Ctx) {
  const no = adminGuard(req);
  if (no) return no;
  const body = (await req.json().catch(() => null)) as { done?: unknown } | null;
  return reply(setInboxDone(params.id, body?.done === true));
}
export async function DELETE(req: Request, { params }: Ctx) {
  const no = adminGuard(req);
  if (no) return no;
  return reply(deleteInbox(params.id));
}
