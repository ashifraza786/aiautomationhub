import { z } from "zod";
import { sql } from "drizzle-orm";
import { getDb, writeProfile } from "./db.js";
import { contactSubmissions as c } from "../drizzle/schema.js";
import { columns } from "../shared/leadCsv.js";
export const batch = z
  .array(z.array(z.string().max(20000)).length(6))
  .min(1)
  .max(100)
  .refine((rows) => JSON.stringify(rows).length <= 500000);
const schema = z.tuple([
  z.string().trim().min(1).max(255),
  z.string().trim().max(320).email(),
  z
    .string()
    .trim()
    .max(20)
    .regex(/^\+?[0-9 ()-]+$/)
    .refine((v) => /^\d{7,15}$/.test(v.replace(/\D/g, ""))),
  z.string().trim().min(1).max(20000),
  z.string().trim().max(255),
  z.string().trim().max(120),
]);
export async function inspectBatch(rows: string[][], save = false) {
  const db = await getDb();
  if (!db) throw Error("Database unavailable");
  const parsed = rows.map((row) => schema.safeParse(row));
  const pairs = parsed.flatMap((p) =>
    p.success
      ? [[p.data[1].toLowerCase(), p.data[2].replace(/\D/g, "")] as const]
      : [],
  );
  const email = sql<string>`lower(trim(${c.email}))`,
    phone = sql<string>`regexp_replace(${c.phone},'[^0-9]','','g')`;
  const matches = pairs.length
    ? await db
        .select({ email, phone })
        .from(c)
        .where(
          sql`${c.moderation}='inbox' and (${email} in ${pairs.map((p) => p[0])} or ${phone} in ${pairs.map((p) => p[1])})`,
        )
    : [];
  const emails = new Set(matches.map((m) => m.email)),
    phones = new Set(matches.map((m) => m.phone));
  const results: string[] = [];
  for (const p of parsed) {
    if (!p.success) {
      results.push("Invalid " + columns[Number(p.error.issues[0]?.path[0])]);
      continue;
    }
    const [fullName, email, phone, requirements, company, industry] = p.data;
    const e = email.toLowerCase(),
      n = phone.replace(/\D/g, "");
    if (emails.has(e) || phones.has(n)) {
      results.push("Duplicate");
      continue;
    }
    emails.add(e);
    phones.add(n);
    if (!save) {
      results.push("Ready");
      continue;
    }
    try {
      const r = await writeProfile(null, {
        fullName,
        email,
        phone,
        requirements,
        company,
        industry,
        sourceUrl: "",
        acquisition: "Manual",
        assessment: Array(5).fill(null),
      });
      results.push(
        r && "saved" in r ? "Imported" : r ? "Duplicate" : "Conflict",
      );
    } catch {
      results.push("Failed");
    }
  }
  return results;
}
