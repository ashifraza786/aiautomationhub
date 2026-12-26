import { z } from "zod";
export const channels = [
  "Unspecified",
  "Email",
  "Phone",
  "Do not contact",
] as const;
const person = z
  .object({
    name: z.string().trim().max(200),
    role: z.string().trim().max(200),
    email: z
      .string()
      .trim()
      .max(254)
      .pipe(z.union([z.literal(""), z.email()])),
    phone: z
      .string()
      .trim()
      .max(32)
      .refine(
        (v) =>
          !v ||
          (/^\+?[\d ().-]+$/.test(v) &&
            /^\d{7,15}$/.test(v.replace(/\D/g, ""))),
        "Enter a phone number with 7 to 15 digits.",
      ),
    channel: z.enum(channels),
    notes: z.string().trim().max(800),
  })
  .refine((p) => p.name || p.role, "Enter a name or role.")
  .refine(
    (p) => p.channel !== "Email" || p.email,
    "Add the preferred email address.",
  )
  .refine(
    (p) => p.channel !== "Phone" || p.phone,
    "Add the preferred phone number.",
  );
export type LeadPerson = z.infer<typeof person>;
export function newPerson(name = "", role = ""): LeadPerson {
  return {
    name,
    role,
    email: "",
    phone: "",
    channel: "Unspecified",
    notes: "",
  };
}
export const leadContacts = z
  .array(person)
  .max(12)
  .refine((list) => {
    const emails = list.map((p) => p.email.toLowerCase()).filter(Boolean);
    return new Set(emails).size === emails.length;
  }, "Each work email must be unique within this lead.");
export function restoreContacts(row: {
  contacts?: LeadPerson[] | null;
  decisionMaker: string;
  decisionRole: string;
}) {
  return (
    row.contacts ??
    (row.decisionMaker || row.decisionRole
      ? [newPerson(row.decisionMaker, row.decisionRole)]
      : [])
  );
}
