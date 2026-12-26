import { teamSizes, siteStates } from "../shared/companyBrief.js";
import { sql, and, eq, desc, asc } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "./db.js";
import {
  ownership as o,
  contactSubmissions as c,
  leadResearch as r,
} from "../drizzle/schema.js";

export const intelligenceFilter = z.object({
  owner: z
    .union([
      z.literal("assigned"),
      z.literal("unassigned"),
      z.number().int().positive().max(2147483647),
    ])
    .optional(),
  industry: z.string().trim().max(120).optional(),
  location: z.string().trim().max(160).optional(),
  category: z.string().trim().max(48).optional(),
  channel: z.string().trim().max(60).optional(),
  source: z.enum(["legacy", "contact", "consultation", "manual"]).optional(),
  search: z.string().trim().max(100),
  priority: z.enum(["All", "Hot", "Warm", "Cold", "Unscored"]),
  research: z.enum(["All", "Not started", "In progress", "Verified evidence"]),
  size: z.enum(teamSizes).optional(),
  site: z.enum(siteStates).optional(),
  scope: z.enum(["Active", "All"]),
  page: z.number().int().min(1).max(100000),
});
export async function leadIntelligence(
  input: z.infer<typeof intelligenceFilter>,
  exporting = false,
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
  const size = sql<string>`coalesce(${r.companyBrief}->>'size','Unknown')`;
  const site = sql<string>`coalesce(${r.companyBrief}->>'siteState','Not reviewed')`;
  const categories = sql<string | null>`${r.companyBrief}->>'categories'`;
  const latest = db
    .selectDistinctOn([o.leadId], {
      lead: o.leadId,
      person: o.ownerId,
      label: o.ownerName,
      ver: o.version,
    })
    .from(o)
    .orderBy(o.leadId, desc(o.version))
    .as("latest");
  const where = and(
    input.owner === "assigned"
      ? sql`${latest.person} is not null`
      : input.owner === "unassigned"
        ? sql`${latest.person} is null`
        : input.owner
          ? eq(latest.person, input.owner)
          : undefined,
    input.source ? eq(c.source, input.source) : undefined,
    input.channel
      ? sql`lower(${c.acquisition})=lower(${input.channel}::text)`
      : undefined,
    input.industry
      ? sql`strpos(lower(${c.industry}),lower(${input.industry}::text))>0`
      : undefined,
    input.location
      ? sql`strpos(lower(${r.companyBrief}->>'location'),lower(${input.location}::text))>0`
      : undefined,
    input.category
      ? sql`exists(select 1 from unnest(string_to_array(${categories}, ',')) as labels(tag) where lower(trim(tag))=lower(${input.category}::text))`
      : undefined,
    input.size ? sql`${size}=${input.size}` : undefined,
    input.site ? sql`${site}=${input.site}` : undefined,
    eq(c.moderation, "inbox"),
    input.scope === "Active"
      ? sql`${c.status} not in ('won','lost','closed')`
      : undefined,
    input.priority === "All" ? undefined : sql`${band}=${input.priority}`,
    input.research === "All" ? undefined : sql`${research}=${input.research}`,
    input.search
      ? sql`strpos(lower(concat_ws(' ',${c.fullName},${c.company},${c.industry},${r.service},${r.companyBrief}->>'location',${r.companyBrief}->>'tools')),lower(${input.search}::text))>0`
      : undefined,
  );
  const matched = db
    .select({
      origin: sql<string>`coalesce(${c.source}::text,'Unknown')`.as("origin"),
      rating: band.as("rating"),
      progress: research.as("progress"),
      person: latest.person,
      label: latest.label,
      stage: c.status,
      late: overdue.as("late"),
    })
    .from(c)
    .leftJoin(r, eq(c.id, r.leadId))
    .leftJoin(latest, eq(latest.lead, c.id))
    .where(where)
    .as("m");
  const [groups, rows] = await Promise.all([
    db
      .select({
        dimension: sql<string>`case when grouping(origin)=0 then 'source' when grouping(rating)=0 then 'priority' when grouping(progress)=0 then 'research' when grouping(owner_id)=0 then 'owner' else 'total' end`,
        label: sql<string>`coalesce(origin,rating,progress,case when owner_id is null then 'Unassigned' else coalesce(max(owner_name),'Account')||' #'||owner_id end)`,
        total: sql<number>`count(*)::int`,
        hot: sql<number>`count(*) filter(where rating='Hot')::int`,
        missing: sql<number>`count(*) filter(where progress='Not started')::int`,
        late: sql<number>`count(*) filter(where late)::int`,
        active: sql<number>`count(*) filter(where status not in ('won','lost','closed'))::int`,
        won: sql<number>`count(*) filter(where status='won')::int`,
      })
      .from(matched)
      .groupBy(sql`grouping sets ((),(origin),(rating),(progress),(owner_id))`),
    db
      .select({
        id: c.id,
        name: c.fullName,
        ownerId: latest.person,
        ownerName: latest.label,
        ownerVersion: latest.ver,
        ...(exporting
          ? { email: c.email, phone: c.phone, requirements: c.requirements }
          : {}),
        company: c.company,
        industry: c.industry,
        status: c.status,
        source: c.source,
        channel: c.acquisition,
        categories,
        followUp: c.followUp,
        service: r.service,
        size,
        site,
        location: sql<string | null>`${r.companyBrief}->>'location'`,
        model: sql<string | null>`${r.companyBrief}->>'model'`,
        checked: sql<string | null>`${r.companyBrief}->>'reviewedOn'`,
        opportunity: r.opportunity,
        score,
        band,
        research,
        overdue,
      })
      .from(c)
      .leftJoin(r, eq(c.id, r.leadId))
      .leftJoin(latest, eq(latest.lead, c.id))
      .where(where)
      .orderBy(
        desc(overdue),
        sql`${score} desc nulls last`,
        asc(c.followUp),
        desc(c.id),
      )
      .limit(exporting ? 1001 : 20)
      .offset((input.page - 1) * 20),
  ]);
  const summary = groups.find((g) => g.dimension === "total")!;
  const { total, hot, missing, late } = summary;
  return {
    stats: { total, hot, missing, late },
    rows,
    analytics: {
      won: summary.won,
      groups: groups
        .filter((g) => g.dimension !== "total")
        .sort((a, b) => b.total - a.total || a.label.localeCompare(b.label)),
    },
  };
}
