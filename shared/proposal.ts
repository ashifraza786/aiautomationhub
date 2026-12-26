import { z } from "zod";
const text = (n: number) => z.string().trim().min(1).max(n);
const pct = z.number().int().min(0).max(10000);
export const proposal = z
  .object({
    title: text(160),
    brand: text(150),
    sender: text(500),
    client: text(500),
    scope: text(5000),
    terms: text(5000),
    validUntil: z.iso.date(),
    items: z
      .array(
        z.object({
          label: text(300),
          qty: z.number().int().min(1).max(10000),
          paise: z.number().int().min(1).max(99999999999),
        }),
      )
      .min(1)
      .max(30),
    discount: pct,
    gst: pct,
    milestones: z
      .array(z.object({ label: text(250), share: pct.min(1) }))
      .min(1)
      .max(12),
  })
  .refine(
    (v) => v.milestones.reduce((n, m) => n + m.share, 0) === 10000,
    "Milestones must total 100%",
  )
  .refine(
    (v) => v.items.reduce((n, i) => n + i.qty * i.paise, 0) <= 400000000000,
    "Subtotal exceeds supported amount",
  );
export type Proposal = z.infer<typeof proposal>;
export const todayIST = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Kolkata" });
export const money = (p: number) =>
  (p / 100).toLocaleString("en-IN", { style: "currency", currency: "INR" });
export function totals(p: Proposal) {
  const subtotal = p.items.reduce((n, i) => n + i.qty * i.paise, 0);
  const discount = Math.round((subtotal * p.discount) / 10000);
  const taxable = subtotal - discount;
  const gst = Math.round((taxable * p.gst) / 10000);
  const total = taxable + gst;
  let cumulative = 0,
    paid = 0;
  const payments = p.milestones.map((m) => {
    cumulative += m.share;
    const target = Math.round((total * cumulative) / 10000);
    const value = target - paid;
    paid = target;
    return value;
  });
  return { subtotal, discount, taxable, gst, total, payments };
}
