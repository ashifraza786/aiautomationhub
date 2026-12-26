import { sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getDb } from "./db.js";
import {
  contactSubmissions as leads,
  enquiryReviews as reviews,
} from "../drizzle/schema.js";

const digits = sql`regexp_replace(b.phone,'[^0-9]','','g')`;
const email = sql`lower(trim(b.email))=nullif(lower(trim(a.email)),'')`;
const phone = sql`length(${digits}) between 7 and 15 and ${digits}=regexp_replace(a.phone,'[^0-9]','','g')`;
const same = sql`(${email} or (${phone}))`;
export const state = sql<string>`case when ${reviews.decision} in ('linked','separate') then ${reviews.decision}
when exists(select 1 from contact_submissions a join contact_submissions b on b.moderation='inbox' and b.id<a.id and ${same} where a.moderation='inbox' and a.id=${leads.id}) then 'pending' else 'unique' end`;
export const repeatCount = sql<number>`(select count(*)::int from enquiry_reviews x where x.parent_id=${leads.id})`;
async function connection() {
  const db = await getDb();
  if (!db) throw new Error("Reviews unavailable");
  return db;
}
const id = z.number().int().positive().max(2147483647);
export const reviewInput = z.object({
  id,
  version: z.number().int().nonnegative(),
  revision: z.number().int().nonnegative(),
  action: z.enum(["pending", "separate", "linked"]),
  target: id.optional(),
  targetRevision: z.number().int().nonnegative().optional(),
});
export async function decide(input: z.infer<typeof reviewInput>) {
  const db = await connection();
  const linked = input.action === "linked";
  if (linked && (!input.target || input.targetRevision === undefined))
    throw new TRPCError({ code: "BAD_REQUEST" });
  const result = await db.execute(sql`
insert into enquiry_reviews(enquiry_id,parent_id,decision)
select a.id,${linked ? input.target : null}::integer,${input.action}::text from contact_submissions a
where a.moderation='inbox' and a.id=${input.id} and a.source in ('contact','consultation') and a.revision=${input.revision}
and (${input.version}::int=0 or exists(select 1 from enquiry_reviews r where r.enquiry_id=a.id and r.version=${input.version}))
and ${linked ? sql`exists(select 1 from contact_submissions b where b.id=${input.target} and b.moderation='inbox' and b.id<a.id and b.revision=${input.targetRevision} and ${same})` : sql`true`}
on conflict(enquiry_id) do update set decision=excluded.decision,parent_id=excluded.parent_id,reviewed_at=now(),version=enquiry_reviews.version+1
where enquiry_reviews.version=${input.version}
returning enquiry_id`);
  if (!result.rows.length)
    throw new TRPCError({
      code: "CONFLICT",
      message: "Records changed. Refresh to review again.",
    });
  return { success: true };
}
export const historyInput = z.object({ id, before: id.optional() });
export async function matches(input: z.infer<typeof historyInput>) {
  const db = await connection();
  const result = await db.execute<{
    id: number;
    name: string;
    email: string;
    phone: string;
    source: string;
    preview: string;
    revision: number;
    by_email: boolean;
    by_phone: boolean;
    related: string;
    submitted: string;
  }>(sql`
select b.id,b."fullName" as name,b.email,b.phone,b.source,left(b.requirements,200) as preview,b.revision,
${email} as by_email,(${phone}) as by_phone,
case when r.parent_id=b.id then 'Linked lead' when x.parent_id=a.id then 'Confirmed repeat' else 'Possible match' end as related,
to_char(b."createdAt",'YYYY-MM-DD') as submitted
from contact_submissions a join contact_submissions b on b.moderation='inbox' and b.id<>a.id
left join enquiry_reviews r on r.enquiry_id=a.id
left join enquiry_reviews x on x.enquiry_id=b.id
where a.moderation='inbox' and a.id=${input.id} and a.source in ('contact','consultation')
and ((b.moderation='inbox' and b.id<a.id and ${same}) or r.parent_id=b.id or x.parent_id=a.id)
and ${input.before ? sql`b.id<${input.before}` : sql`true`}
order by b.id desc limit 11`);
  return { rows: result.rows.slice(0, 10), more: result.rows.length > 10 };
}
