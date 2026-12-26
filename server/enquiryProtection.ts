import { createHmac } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { sql, and, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { contactSubmissions as leads } from "../drizzle/schema.js";
import { getDb } from "./db.js";

async function connection() {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
  return db;
}
export async function limitEnquiries(ip: string | undefined) {
  const key = process.env.ENQUIRY_LIMIT_KEY;
  if (!ip || !key || key.length < 32)
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Enquiry service unavailable",
    });
  const bucket = createHmac("sha256", key)
    .update(ip.replace(/^::ffff:/, ""))
    .digest("hex");
  const db = await connection();
  const result = await db.execute(sql`
with expired as (
delete from enquiry_limits where bucket in (
select bucket from enquiry_limits where started < now()-interval '1 day' and bucket<>${bucket} order by started limit 25
))
insert into enquiry_limits(bucket) values (${bucket})
on conflict(bucket) do update set
hits=case when enquiry_limits.started<=now()-interval '10 minutes' then 1 else enquiry_limits.hits+1 end,
started=case when enquiry_limits.started<=now()-interval '10 minutes' then now() else enquiry_limits.started end
returning hits`);
  if (Number(result.rows[0].hits) > 5)
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "Too many enquiries. Please try again later.",
    });
}
export function flag(input: {
  websiteCheck?: string;
  requirements: string;
  fullName: string;
  company?: string;
}) {
  if (input.websiteCheck?.trim()) return "Hidden field filled";
  if (/https?:\/\/|www\./i.test(input.fullName)) return "Link in name";
  if ((input.requirements.match(/https?:\/\/|www\./gi)?.length ?? 0) >= 4)
    return "Several links in request";
  if (/(.)\1{19,}/u.test(input.requirements)) return "Repeated characters";
  return null;
}
export const queue = z.enum(["inbox", "review", "spam"]);
export const moderationInput = z.object({
  id: z.number().int().positive().max(2147483647),
  version: z.number().int().nonnegative(),
  action: z.enum(["spam", "inbox"]),
});
export async function moderate(input: z.infer<typeof moderationInput>) {
  const [row] = await (
    await connection()
  )
    .update(leads)
    .set({
      moderation: input.action,
      moderationReason:
        input.action === "spam" ? "Marked by CRM reviewer" : null,
      moderationVersion: sql`${leads.moderationVersion}+1`,
    })
    .where(
      and(
        eq(leads.id, input.id),
        eq(leads.moderationVersion, input.version),
        inArray(leads.source, ["contact", "consultation"]),
        eq(leads.status, "new"),
        sql`${leads.moderation}<>${input.action}`,
      ),
    )
    .returning({ id: leads.id });
  if (!row)
    throw new TRPCError({
      code: "CONFLICT",
      message: "Refresh and check the enquiry status.",
    });
  return row;
}
