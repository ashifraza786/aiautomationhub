import { z } from "zod";
const required = (max: number) => z.string().trim().min(1).max(max);
export const acceptance = z.object({
  signer: required(150),
  date: z.iso.date(),
  reference: required(500),
  contract: required(500),
  payment: z.enum(["Received", "Not required upfront"]),
  paymentReference: required(500),
});
export const tasks = [
  "Billing details verified",
  "Primary contact verified",
  "Kickoff completed",
  "Delivery owner assigned",
] as const;
export const states = ["Onboarding", "Active", "Paused", "Archived"] as const;
export const account = z
  .object({
    organization: required(255),
    address: required(1000),
    taxId: z.string().trim().max(50),
    billingEmail: z.string().trim().email().max(320),
    contacts: z
      .array(
        z.object({
          name: required(255),
          email: z.string().trim().email().max(320),
          phone: z.string().trim().max(30),
          role: required(100),
        }),
      )
      .min(1)
      .max(10),
    checks: z.array(z.boolean()).length(4),
    state: z.enum(states),
  })
  .refine(
    (a) => a.state !== "Active" || a.checks.every(Boolean),
    "Complete onboarding before activation",
  )
  .refine(
    (a) =>
      new Set(a.contacts.map((c) => c.email.toLowerCase())).size ===
      a.contacts.length,
    "Duplicate contact email",
  );
export type Account = z.infer<typeof account>;
export type Acceptance = z.infer<typeof acceptance>;
