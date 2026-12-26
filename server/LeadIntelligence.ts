import { sql, and, eq, desc, asc } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "./db.js";
import {
  contactSubmissions as c,
  leadResearch as r,
} from "../drizzle/schema.js";

export const intelligenceFilter = z.object({
  search: z.string().trim().max(100),
  priority: z.enum(["All", "Hot", "Warm", "Cold", "Unscored"]),
  research: z.enum(["All", "Not started", "In progress", "Verified evidence"]),
  scope: z.enum(["Active", "All"]),
  page: z.number().int().min(1).max(100000),
});
export async function leadIntelligence(
  input: z.infer<typeof intelligenceFilter>,
) {
  const db = await getDb();
  if (!db) throw new Error("Lead data unavailable");
  // Same five assessment weights as LeadProfile. Missing ratings remain unscored.
  const score = sql<
    number | null
  >`(case when jsonb_typeof(${c.assessment})='array' and jsonb_array_length(${c.assessment})=5 then
((${c.assessment}->>0)::int*25+(${c.assessment}->>1)::int*25+(${c.assessment}->>2)::int*20+(${c.assessment}->>3)::int*15+(${c.assessment}->>4)::int*15)/100.0 end)::float8`;
  const band = sql<string>`case when ${score} is null then 'Unscored' when ${score}>=75 then 'Hot' when ${score}>=45 then 'Warm' else 'Cold' end`;
  const research = sql<string>`case when ${r.leadId} is null then 'Not started'
when exists(select 1 from jsonb_array_elements(${r.evidence}) as ev where nullif(trim(ev->>'verifiedOn'),'') is not null and nullif(trim(ev->>'finding'),'') is not null and nullif(trim(ev->>'url'),'') is not null)
then 'Verified evidence' else 'In progress' end`;
  const overdue = sql<boolean>`coalesce(${c.status} not in ('won','lost','closed') and ${c.followUp}<(now() at time zone 'Asia/Kolkata')::date,false)`;
  const where = and(
    eq(c.moderation, "inbox"),
    input.scope === "Active"
      ? sql`${c.status} not in ('won','lost','closed')`
      : undefined,
    input.priority === "All" ? undefined : sql`${band}=${input.priority}`,
    input.research === "All" ? undefined : sql`${research}=${input.research}`,
    input.search
      ? sql`strpos(lower(concat_ws(' ',${c.fullName},${c.company},${c.industry},${r.service})),lower(${input.search}::text))>0`
      : undefined,
  );
  const [stats, rows] = await Promise.all([
    db
      .select({
        total: sql<number>`count(*)::int`,
        hot: sql<number>`count(*) filter(where ${score}>=75)::int`,
        missing: sql<number>`count(*) filter(where ${r.leadId} is null)::int`,
        late: sql<number>`count(*) filter(where ${overdue})::int`,
      })
      .from(c)
      .leftJoin(r, eq(c.id, r.leadId))
      .where(where),
    db
      .select({
        id: c.id,
        name: c.fullName,
        company: c.company,
        industry: c.industry,
        status: c.status,
        source: c.source,
        followUp: c.followUp,
        service: r.service,
        opportunity: r.opportunity,
        score,
        band,
        research,
        overdue,
      })
      .from(c)
      .leftJoin(r, eq(c.id, r.leadId))
      .where(where)
      .orderBy(
        desc(overdue),
        sql`${score} desc nulls last`,
        asc(c.followUp),
        desc(c.id),
      )
      .limit(20)
      .offset((input.page - 1) * 20),
  ]);
  return { stats: stats[0], rows };
}
