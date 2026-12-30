import "server-only";
import { addToInbox } from "./db";
import { countHit, tooMany, visitorIp } from "./limit";
import type { InboxKind } from "./shop-types";

const HOUR = 3_600_000;
/**
 * Saves a form for Admin > Inbox, then emails the team. The saved copy is what
 * counts, so a failed email never loses a customer. False = too many from one visitor.
 */
export async function receive(req: Request, kind: InboxKind, m: { name: string; email: string; phone: string; body: string }, email: () => Promise<boolean>): Promise<boolean> {
  const key = `form:${visitorIp(req)}`;
  if (tooMany(key, 15, HOUR)) return false;
  countHit(key, HOUR);
  addToInbox(kind, m);
  await email().catch((e: unknown) => console.error(`Could not email a ${kind}`, e));
  return true;
}
export const TOO_MANY = "You've sent a lot of messages. Please wait an hour, or call us.";
