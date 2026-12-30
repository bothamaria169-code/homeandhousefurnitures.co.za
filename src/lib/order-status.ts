import { shippingRules } from "./site";
import type { Order, OrderStatus } from "./types";
import { deliveryWindow } from "./utils";

export const STEPS: { status: OrderStatus; label: string; note: string }[] = [
  { status: "paid", label: "Paid", note: "We've got your order" },
  { status: "packed", label: "Packed", note: "Boxed up and labelled" },
  { status: "shipped", label: "Shipped", note: "On its way to you" },
  { status: "delivered", label: "Delivered", note: "Enjoy your new piece" },
];
/**
 * Current step. Demo orders move along by themselves, one step a minute.
 * Real orders only ever show the status stored in the database.
 * TODO(production): update orders.status from your warehouse or carrier webhook.
 */
export function currentStatus(o: Order, now = Date.now()): OrderStatus {
  if (!o.demo) return o.status;
  const minutes = Math.floor((now - new Date(o.created_at).getTime()) / 60_000);
  return STEPS[Math.min(Math.max(minutes, 0), STEPS.length - 1)]?.status ?? "paid";
}
export const orderEta = (o: Order) => deliveryWindow(o.created_at, o.shipping_method === "express" ? shippingRules.expressDays : shippingRules.standardDays);
