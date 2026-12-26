import { and, eq, desc, lt, sql, count } from "drizzle-orm";
import { z } from "zod";
import { securityEvents as events } from "../drizzle/schema.js";
import { getDb } from "./db.js";
async function connection() {
  const db = await getDb();
  if (!db) throw new Error("Security history unavailable");
  return db;
}
const failures = {
  "Backup code request": "Recovery",
  "Password recovery": "Recovery",
  "Authenticator recovery": "Recovery",
  "Founder sign-in": "Login",
  "Authenticator setup": "MFA",
  "Authenticator confirmation": "MFA",
  "Password change": "Password",
};
export async function rejected(event: keyof typeof failures) {
  await (await connection())
    .insert(events)
    .values({ category: failures[event], event, outcome: "Failed" });
}
export const filters = z.object({
  category: z.enum([
    "All",
    "Login",
    "MFA",
    "Password",
    "Session",
    "Role",
    "Recovery",
  ]),
  outcome: z.enum(["All", "Success", "Failed"]),
  before: z.number().int().positive().optional(),
});
export async function alerts() {
  const [row] = await (
    await connection()
  )
    .select({ total: count() })
    .from(events)
    .where(
      and(
        eq(events.category, "Login"),
        eq(events.outcome, "Failed"),
        sql`${events.occurredAt} >= now()-interval '15 minutes'`,
      ),
    );
  return { failures: row.total, warning: row.total >= 5 };
}
export async function history(input: z.infer<typeof filters>) {
  const rows = await (
    await connection()
  )
    .select()
    .from(events)
    .where(
      and(
        input.before ? lt(events.id, input.before) : undefined,
        input.category === "All"
          ? undefined
          : eq(events.category, input.category),
        input.outcome === "All" ? undefined : eq(events.outcome, input.outcome),
      ),
    )
    .orderBy(desc(events.id))
    .limit(26);
  return { rows: rows.slice(0, 25), more: rows.length > 25 };
}
