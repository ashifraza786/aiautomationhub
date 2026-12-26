import { sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "./db.js";
export const timelineInput = z.object({
  leadId: z.number().int().positive().max(2147483647),
  kind: z.enum(["All", "CRM", "Research", "Qualification", "Ownership"]),
  page: z.number().int().min(1).max(100000),
});
export async function leadTimeline({
  leadId,
  kind,
  page,
}: z.infer<typeof timelineInput>) {
  const db = await getDb();
  if (!db) throw Error("Database unavailable");
  type Ratings = (number | null)[] | null;
  const rows = await db
    .select({
      id: sql<number>`t.id`,
      kind: sql<string>`t.kind`,
      at: sql<number>`(extract(epoch from t.changed_at)*1000)::float8`,
      summary: sql<string>`t.summary`,
      prior: sql<Ratings>`t.prior`,
      current: sql<Ratings>`t.current_ratings`,
    })
    .from(
      sql`(
 SELECT id,changed_at,'CRM'::text AS kind,
 concat_ws(' · ',case when previous<>status then previous::text||' → '||status::text else status::text end,nullif(note,''),case when follow_up is not null then 'Follow-up '||follow_up::text end) as summary,
 null::jsonb as prior,null::jsonb as current_ratings
 FROM lead_changes WHERE lead_id=${leadId}
 UNION ALL
 SELECT id,changed_at,kind,replace(array_to_string(fields,', '),'_',' '),prior,current_ratings
 FROM lead_activity_detail WHERE lead_id=${leadId}
 UNION ALL
 SELECT id,changed_at,'Ownership',concat_ws(' · ',case when owner_id is null then 'Assignment removed' else 'Assigned to '||owner_name||' #'||owner_id::text end,changed_by),null::jsonb,null::jsonb
 FROM enquiry_ownership WHERE lead_id=${leadId}
 ) t`,
    )
    .where(kind === "All" ? undefined : sql`t.kind=${kind}`)
    .orderBy(sql`t.changed_at desc,t.kind,t.id desc`)
    .limit(21)
    .offset((page - 1) * 20);
  return { items: rows.slice(0, 20), more: rows.length > 20 };
}
