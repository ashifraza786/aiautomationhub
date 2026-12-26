import { z } from "zod";
import type { Proposal, totals } from "./proposal.js";
export const methods = [
  "Bank transfer",
  "UPI",
  "Card",
  "Cash",
  "Cheque",
  "Other",
] as const;
export const receipt = z.object({
  invoiceId: z.number().int().positive().max(2147483647),
  amount: z.number().int().positive().max(800000000000),
  received: z.iso.date(),
  method: z.enum(methods),
  reference: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .transform((v) => v.toUpperCase()),
});
export function parts({
  quote,
  amounts: a,
}: {
  quote: Proposal;
  amounts: ReturnType<typeof totals>;
}) {
  let cumulative = 0,
    allocatedTax = 0,
    allocatedDiscount = 0,
    paid = 0;
  return quote.milestones.map((m, i) => {
    cumulative += m.share;
    const total = a.payments[i];
    paid += total;
    const taxTarget = Math.min(
      allocatedTax + total,
      Math.max(
        allocatedTax,
        a.gst - (a.total - paid),
        Math.round((a.gst * cumulative) / 10000),
      ),
    );
    const discountTarget = Math.round((a.discount * cumulative) / 10000);
    const gst = taxTarget - allocatedTax,
      discount = discountTarget - allocatedDiscount;
    allocatedTax = taxTarget;
    allocatedDiscount = discountTarget;
    return {
      label: m.label,
      share: m.share,
      total,
      gst,
      discount,
      taxable: total - gst,
      subtotal: total - gst + discount,
    };
  });
}
export type Bill = {
  project: string;
  brand: string;
  sender: string;
  organization: string;
  address: string;
  taxId: string;
  email: string;
  quoteRef: string;
  terms: string;
  discountRate: number;
  gstRate: number;
  part: ReturnType<typeof parts>[number];
};
export const invoiceNumber = (id: number) =>
  "AAH-I-" + String(id).padStart(6, "0");
export function statusOf(
  i: { paid: number; total: number; due: string },
  today: string,
) {
  return i.paid === i.total
    ? "Paid"
    : i.due < today
      ? "Overdue"
      : i.paid
        ? "Partial"
        : "Unpaid";
}
