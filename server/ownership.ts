import { sql, eq, desc } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getDb } from "./db.js";
import { ownership } from "../drizzle/schema.js";
import { enabled } from "./teamAccess.js";
import { ENV } from "./_core/env.js";

const id = z.number().int().positive().max(2147483647);
export const filter = z.union([
  z.literal("assigned"),
  z.literal("unassigned"),
  id,
]);
export const change = z.object({
  leadId: id,
  version: z.number().int().min(0).max(2147483646),
  ownerId: id.nullable(),
  note: z.string().trim().max(300),
});
async function connection() {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
  return db;
}
const eligible =
  () => sql`select u.id,coalesce(nullif(trim(u.name),''),'Account') as name,t.team_role as role
from users u join team_access t on t.user_id=u.id and t.subject=u."openId"
where u.role='user' and u."openId" <> ${ENV.ownerOpenId ?? ""} and t.team_role in ('Admin','Sales Manager','Employee')`;
export async function directory() {
  if (!enabled()) return { enabled: false, people: [] };
  const result = await (
    await connection()
  ).execute<{ id: number; name: string; role: string; total: number }>(sql`
with eligible as (${eligible()}), latest as (
select distinct on (lead_id) lead_id,owner_id from enquiry_ownership order by lead_id,version desc)
select e.id,e.name,e.role,count(c.id)::int as total from eligible e
left join latest a on a.owner_id=e.id
left join contact_submissions c on c.id=a.lead_id and c.moderation='inbox' and c.source in ('contact','consultation')
group by e.id,e.name,e.role order by e.name,e.id`);
  return { enabled: true, people: result.rows };
}
export async function assign(
  input: z.infer<typeof change>,
  actor: { id?: number; role?: string } | null | undefined,
) {
  if (
    !actor ||
    (!actor.id && actor.role !== "admin") ||
    (!enabled() && input.ownerId !== null)
  )
    throw new TRPCError({ code: "FORBIDDEN" });
  const editor = actor.role === "admin" ? "Founder" : "Account #" + actor.id;
  const result = await (
    await connection()
  ).execute(sql`
with eligible as (${eligible()}), target as (
select id from contact_submissions where id=${input.leadId} and source in ('contact','consultation') and moderation='inbox' for update),
latest as (select version,owner_id from enquiry_ownership where lead_id=${input.leadId} order by version desc limit 1)
insert into enquiry_ownership(lead_id,version,owner_id,owner_name,changed_by,note)
select t.id,${input.version + 1},e.id,e.name,${editor},${input.note} from target t
left join latest l on true left join eligible e on e.id=${input.ownerId}::integer
where coalesce(l.version,0)=${input.version} and (e.id is not null or ${input.ownerId}::integer is null)
and l.owner_id is distinct from e.id
on conflict(lead_id,version) do nothing returning id`);
  if (!result.rows.length)
    throw new TRPCError({
      code: "CONFLICT",
      message: "Refresh the enquiry and verify the owner.",
    });
  return { success: true };
}
export async function history(leadId: number) {
  return (await connection())
    .select()
    .from(ownership)
    .where(eq(ownership.leadId, leadId))
    .orderBy(desc(ownership.version));
}
