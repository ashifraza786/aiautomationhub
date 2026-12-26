import { ownership } from "../drizzle/schema.js";
import { state, repeatCount } from "./enquiryReview.js";
import { enquiryReviews as reviews } from "../drizzle/schema.js";
import { and, desc, eq, inArray, lt, or, sql } from "drizzle-orm";
import { contactSubmissions as leads } from "../drizzle/schema.js";
import { getDb } from "./db.js";

export async function websiteInbox(input: {
  source: "all" | "contact" | "consultation";
  status: "all" | typeof leads.$inferSelect.status;
  channel?: import("../shared/attribution.js").Channel;
  review?: "pending" | "separate" | "linked" | "unique";
  queue: "inbox" | "review" | "spam";
  owner?: "assigned" | "unassigned" | number;
  search: string;
  before?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Enquiries unavailable");
  const digits = input.search.replace(/\D/g, "");
  const where = and(
    input.owner === "assigned"
      ? sql`${ownership.ownerId} is not null`
      : input.owner === "unassigned"
        ? sql`${ownership.ownerId} is null`
        : input.owner
          ? eq(ownership.ownerId, input.owner)
          : undefined,
    eq(leads.moderation, input.queue),
    input.review ? sql`${state}=${input.review}` : undefined,
    input.channel
      ? sql`coalesce(${leads.attribution}->>'channel','Untracked')=${input.channel}`
      : undefined,
    inArray(leads.source, ["contact", "consultation"]),
    input.source === "all" ? undefined : eq(leads.source, input.source),
    input.status === "all" ? undefined : eq(leads.status, input.status),
    input.before ? lt(leads.id, input.before) : undefined,
    input.search
      ? or(
          sql`strpos(lower(concat_ws(' ',${leads.fullName},${leads.company},${leads.email},${leads.attribution}->>'source',${leads.attribution}->>'medium',${leads.attribution}->>'campaign',${leads.attribution}->>'referrer')),lower(${input.search}::text))>0`,
          digits && /^[+0-9 ()-]+$/.test(input.search)
            ? sql`strpos(regexp_replace(${leads.phone},'[^0-9]','','g'),${digits})>0`
            : undefined,
        )
      : undefined,
  );
  const rows = await db
    .select({
      id: leads.id,
      ownerId: ownership.ownerId,
      ownerName: ownership.ownerName,
      ownerVersion: ownership.version,
      moderation: leads.moderation,
      moderationReason: leads.moderationReason,
      moderationVersion: leads.moderationVersion,
      revision: leads.revision,
      review: state,
      repeatCount,
      version: reviews.version,
      parentId: reviews.parentId,
      attribution: leads.attribution,
      fullName: leads.fullName,
      company: leads.company,
      email: leads.email,
      phone: leads.phone,
      source: leads.source,
      status: leads.status,
      createdAt: leads.createdAt,
      preview: sql<string>`left(${leads.requirements},240)`,
    })
    .from(leads)
    .leftJoin(
      ownership,
      sql`${ownership.id}=(select h.id from enquiry_ownership h where h.lead_id=${leads.id} order by h.version desc limit 1)`,
    )
    .leftJoin(reviews, eq(reviews.enquiryId, leads.id))
    .where(where)
    .orderBy(desc(leads.id))
    .limit(21);
  return { rows: rows.slice(0, 20), more: rows.length > 20 };
}
