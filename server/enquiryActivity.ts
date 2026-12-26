import { and, eq, lt, desc, isNull, isNotNull, count } from "drizzle-orm";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import {
  enquiryEvents as e,
  enquiryReads as r,
  contactSubmissions as leads,
} from "../drizzle/schema.js";
import { getDb } from "./db.js";

const id = z.number().int().positive().max(2147483647);
export const filters = z.object({
  leadId: id.optional(),
  before: id.optional(),
  kind: z.enum(["New", "Spam", "Assignment", "Duplicate", "Status"]).optional(),
  mode: z.enum(["All", "Unread", "Read", "My assignments"]),
});
export const decision = z.object({ id, read: z.boolean() });
type User = { role?: string; id?: number; openId?: string } | null | undefined;
function identity(user: User) {
  if (!user?.openId) throw new TRPCError({ code: "UNAUTHORIZED" });
  return user.openId;
}
async function connection() {
  const db = await getDb();
  if (!db) throw new Error("Activity unavailable");
  return db;
}
export async function feed(user: User, input: z.infer<typeof filters>) {
  const reader = identity(user);
  const db = await connection();
  const joined = and(eq(r.eventId, e.id), eq(r.reader, reader));
  const scope = input.leadId ? eq(e.leadId, input.leadId) : undefined;
  const [rows, [badge]] = await Promise.all([
    db
      .select({
        id: e.id,
        leadId: e.leadId,
        kind: e.kind,
        title: e.title,
        at: e.happenedAt,
        readAt: r.readAt,
        queue: leads.moderation,
      })
      .from(e)
      .innerJoin(leads, eq(leads.id, e.leadId))
      .leftJoin(r, joined)
      .where(
        and(
          scope,
          input.before ? lt(e.id, input.before) : undefined,
          input.kind ? eq(e.kind, input.kind) : undefined,
          input.mode === "Unread"
            ? isNull(r.eventId)
            : input.mode === "Read"
              ? isNotNull(r.eventId)
              : input.mode === "My assignments"
                ? eq(e.ownerId, user?.id ?? -1)
                : undefined,
        ),
      )
      .orderBy(desc(e.id))
      .limit(16),
    db
      .select({ total: count() })
      .from(e)
      .leftJoin(r, joined)
      .where(and(scope, isNull(r.eventId))),
  ]);
  return {
    rows: rows.slice(0, 15),
    more: rows.length > 15,
    unread: badge.total,
  };
}
export async function mark(user: User, input: z.infer<typeof decision>) {
  const reader = identity(user),
    db = await connection();
  if (input.read)
    await db
      .insert(r)
      .values({ reader, eventId: input.id })
      .onConflictDoNothing();
  else
    await db
      .delete(r)
      .where(and(eq(r.reader, reader), eq(r.eventId, input.id)));
  return { success: true };
}
