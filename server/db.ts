import { vendors, costs } from "../drizzle/schema.js";
import { dueOn } from "../shared/finance.js";
import { todayIST as financeToday } from "../shared/proposal.js";
import { parse } from "dotenv";
import { readFileSync } from "node:fs";
import { sql, and, eq, desc, gte, count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import {
  leadChanges,
  leadResearch,
  discoveryMeetings,
  proposals,
  clients,
  projects,
  invoices,
  receipts,
  activity,
  InsertUser,
  users,
  InsertContactSubmission,
  contactSubmissions,
} from "../drizzle/schema.js";
import { ENV } from "./_core/env.js";

let _db: ReturnType<typeof drizzle> | null = null;

// Database configuration
function connectionString() {
  const configured =
    process.env.DATABASE_URL?.trim() || ENV.databaseUrl?.trim();

  if (configured) return configured;

  // Local .env fallback
  if (!process.env.VERCEL) {
    try {
      return parse(
        readFileSync(new URL("../.env", import.meta.url)),
      ).DATABASE_URL?.trim();
    } catch {
      return undefined;
    }
  }
}

function reportFailure(error: unknown): never {
  let cause: any = error;

  for (let i = 0; i < 5 && cause; i++, cause = cause.cause) {
    const code = cause.code;

    if (typeof code === "string" && /^[A-Z0-9_]{3,25}$/.test(code)) {
      console.warn("[Database] Lead query failed. Code:", code);
      throw error;
    }
  }

  console.warn(
    "[Database] Lead query failed. Check Neon connection and permissions.",
  );

  throw error;
}

// Initialize database
export async function getDb() {
  if (_db) return _db;

  const url = connectionString();

  if (!url) {
    console.warn(
      "[Database] DATABASE_URL missing in server environment and project .env",
    );
    return null;
  }

  try {
    _db = drizzle(neon(url));

    console.info("[Database] URL loaded. Client initialized.");

    return _db;
  } catch {
    console.warn("[Database] Invalid Neon connection string");
    return null;
  }
}

// Users
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();

  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };

    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;

    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];

      if (value === undefined) return;

      const normalized = value ?? null;

      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }

    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onConflictDoUpdate({
      target: users.openId,
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user");
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();

  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Save contact form submission
export async function saveContactSubmission(
  submission: InsertContactSubmission,
) {
  const db = await getDb();

  if (!db) throw new Error("Database not available");

  const result = await db.insert(contactSubmissions).values(submission);

  return result;
}

// Fetch leads
export async function getContactSubmissions({
  page = 1,
  limit = 20,
  status = "all",
  source = "all",
}: {
  page?: number;
  limit?: number;
  status?: "all" | NonNullable<InsertContactSubmission["status"]>;
  source?: "all" | "legacy" | "contact" | "consultation" | "manual";
} = {}) {
  const db = await getDb();

  if (!db) throw new Error("Database not available");

  const where = and(
    eq(contactSubmissions.moderation, "inbox"),
    status === "all" ? undefined : eq(contactSubmissions.status, status),

    source === "all" ? undefined : eq(contactSubmissions.source, source),
  );

  const offset = (page - 1) * limit;

  const [rows, totalRows] = await Promise.all([
    db
      .select()
      .from(contactSubmissions)
      .where(where)
      .orderBy(desc(contactSubmissions.createdAt), desc(contactSubmissions.id))
      .limit(limit)
      .offset(offset),

    db.select({ count: count() }).from(contactSubmissions).where(where),
  ]).catch(reportFailure);

  return {
    data: rows,
    total: totalRows[0]?.count ?? 0,
    page,
    limit,
  };
}

// Dashboard statistics
export async function getContactStats() {
  const db = await getDb();

  if (!db) throw new Error("Database not available");

  const now = new Date();

  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );

  const startOfWeek = new Date(startOfToday);

  startOfWeek.setDate(startOfToday.getDate() - startOfToday.getDay());

  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [total, today, thisWeek, thisMonth] = await Promise.all([
    db
      .select({ count: count() })
      .from(contactSubmissions)
      .where(eq(contactSubmissions.moderation, "inbox")),

    db
      .select({ count: count() })
      .from(contactSubmissions)
      .where(
        and(
          eq(contactSubmissions.moderation, "inbox"),
          gte(contactSubmissions.createdAt, startOfToday),
        ),
      ),

    db
      .select({ count: count() })
      .from(contactSubmissions)
      .where(
        and(
          eq(contactSubmissions.moderation, "inbox"),
          gte(contactSubmissions.createdAt, startOfWeek),
        ),
      ),

    db
      .select({ count: count() })
      .from(contactSubmissions)
      .where(
        and(
          eq(contactSubmissions.moderation, "inbox"),
          gte(contactSubmissions.createdAt, startOfMonth),
        ),
      ),
  ]).catch(reportFailure);

  return {
    total: total[0]?.count ?? 0,
    today: today[0]?.count ?? 0,
    thisWeek: thisWeek[0]?.count ?? 0,
    thisMonth: thisMonth[0]?.count ?? 0,
  };
}

// Update lead status
export async function updateLeadStatus(
  id: number,
  previous: NonNullable<InsertContactSubmission["status"]>,
  status: NonNullable<InsertContactSubmission["status"]>,
  fields: {
    revision: number;
    dealInr: string | null;
    followUp: string | null;
    lossReason: string | null;
    changeNote: string | null;
  },
) {
  const db = await getDb();

  if (!db) throw new Error("Database not available");

  const [row] = await db
    .update(contactSubmissions)
    .set({
      status,
      dealInr: fields.dealInr,
      followUp: fields.followUp,
      lossReason: fields.lossReason,
      changeNote: fields.changeNote,
      revision: fields.revision + 1,
    })
    .where(
      and(
        eq(contactSubmissions.id, id),
        eq(contactSubmissions.moderation, "inbox"),
        eq(contactSubmissions.status, previous),
        status === "won"
          ? undefined
          : sql`not exists(select 1 from crm_clients where lead_id=${id})`,
        eq(contactSubmissions.revision, fields.revision),
      ),
    )
    .returning({
      id: contactSubmissions.id,
      status: contactSubmissions.status,
    });

  return row;
}

export async function getPipeline() {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const c = contactSubmissions;
  return db
    .select({
      status: c.status,
      total: count(),
      known: count(c.dealInr),
      value: sql<string>`coalesce(sum(${c.dealInr}),0)::text`,
      due: sql<number>`count(*) filter (where ${c.followUp} <= (now() at time zone 'Asia/Kolkata')::date)::int`,
    })
    .from(c)
    .where(eq(c.moderation, "inbox"))
    .groupBy(c.status);
}
export async function getHistory(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  return db
    .select()
    .from(leadChanges)
    .where(eq(leadChanges.leadId, id))
    .orderBy(desc(leadChanges.id))
    .limit(50);
}

const istDate = sql`(now() at time zone 'Asia/Kolkata')::date`;
const c = contactSubmissions;
const scheduled = sql`${c.moderation}='inbox' and ${c.followUp} is not null and ${c.status} not in ('won','lost','closed')`;
const buckets = {
  overdue: sql`${c.followUp} < ${istDate}`,
  today: sql`${c.followUp} = ${istDate}`,
  upcoming: sql`${c.followUp} > ${istDate}`,
};
export async function followUpQueue(
  bucket: keyof typeof buckets,
  page: number,
) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const limit = 20;
  const [summary, rows] = await Promise.all([
    db
      .select({
        overdue: sql<number>`count(*) filter (where ${buckets.overdue})::int`,
        today: sql<number>`count(*) filter (where ${buckets.today})::int`,
        upcoming: sql<number>`count(*) filter (where ${buckets.upcoming})::int`,
        date: sql<string>`to_char(${istDate},'YYYY-MM-DD')`,
      })
      .from(c)
      .where(scheduled),
    db
      .select({
        id: c.id,
        fullName: c.fullName,
        company: c.company,
        email: c.email,
        phone: c.phone,
        followUp: c.followUp,
        revision: c.revision,
        status: c.status,
        changeNote: c.changeNote,
      })
      .from(c)
      .where(and(scheduled, buckets[bucket]))
      .orderBy(c.followUp, c.id)
      .limit(limit)
      .offset((page - 1) * limit),
  ]);
  return { summary: summary[0]!, rows, limit };
}

export async function recordFollowUp(input: {
  id: number;
  revision: number;
  previous: string;
  next: string | null;
  channel: string;
  note: string;
  action: "complete" | "reschedule" | "log";
}) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const next = input.action === "log" ? input.previous : input.next;
  const verb = {
    complete: "Completed",
    reschedule: "Rescheduled",
    log: "Contact logged",
  }[input.action];
  const note =
    verb +
    " · " +
    input.channel +
    " · due " +
    input.previous +
    (next ? " · next " + next : "") +
    " — " +
    input.note;
  const [result] = await db
    .update(c)
    .set({ followUp: next, changeNote: note, revision: input.revision + 1 })
    .where(
      and(
        scheduled,
        eq(c.id, input.id),
        eq(c.revision, input.revision),
        eq(c.followUp, input.previous),
        input.action !== "log" && next
          ? sql`${next}::date >= ${istDate}`
          : undefined,
      ),
    )
    .returning({ id: c.id, followUp: c.followUp });
  return result;
}

export async function profileById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  return (
    await db
      .select()
      .from(c)
      .where(and(eq(c.id, id), eq(c.moderation, "inbox")))
  )[0];
}

export async function writeProfile(
  target: { id: number; revision: number } | null,
  fields: {
    fullName: string;
    phone: string;
    email: string;
    company: string;
    industry: string;
    requirements: string;
    sourceUrl: string;
    acquisition: string;
    assessment: (number | null)[];
  },
) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const original = target ? await profileById(target.id) : null;
  if (target && (!original || original.revision !== target.revision))
    return null;
  const email = fields.email.toLowerCase(),
    phone = fields.phone.replace(/\D/g, "");
  const checkEmail = original?.email.trim().toLowerCase() !== email;
  const checkPhone = original?.phone.replace(/\D/g, "") !== phone;
  const [match] = await db
    .select({ id: c.id })
    .from(c)
    .where(
      sql`${c.moderation}='inbox' and ${c.id} <> ${target?.id ?? 0} and
 ((${checkEmail}::boolean and lower(trim(${c.email}))=${email}) or
 (${checkPhone}::boolean and regexp_replace(${c.phone},'[^0-9]','','g')=${phone}))`,
    )
    .limit(1);
  if (match) return { duplicate: match.id };
  const values = {
    ...fields,
    company: fields.company || null,
    industry: fields.industry || null,
    sourceUrl: fields.sourceUrl || null,
    acquisition:
      !original || original.source === "manual" ? fields.acquisition : null,
  };
  try {
    const [row] = target
      ? await db
          .update(c)
          .set({
            ...values,
            revision: target.revision + 1,
            changeNote: "Lead profile updated",
          })
          .where(and(eq(c.id, target.id), eq(c.revision, target.revision)))
          .returning({ id: c.id })
      : await db
          .insert(c)
          .values({ ...values, source: "manual" })
          .returning({ id: c.id });
    return row ? { saved: row.id } : null;
  } catch (error) {
    const e = error as { code?: string; cause?: { code?: string } };
    if ((e?.cause?.code ?? e?.code) === "23505") return null;
    throw error;
  }
}

export async function getResearch(
  id: number,
): Promise<typeof leadResearch.$inferSelect | null> {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const [row] = await db
    .select()
    .from(leadResearch)
    .where(eq(leadResearch.leadId, id));
  return row ?? null;
}
export async function saveResearch(
  input: Omit<typeof leadResearch.$inferInsert, "updatedAt" | "revision"> & {
    revision: number;
  },
) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const { leadId, revision, ...fields } = input;
  const [row] =
    revision === 0
      ? await db
          .insert(leadResearch)
          .values({ leadId, ...fields })
          .onConflictDoNothing()
          .returning()
      : await db
          .update(leadResearch)
          .set({ ...fields, revision: revision + 1, updatedAt: sql`now()` })
          .where(
            and(
              eq(leadResearch.leadId, leadId),
              eq(leadResearch.revision, revision),
            ),
          )
          .returning();
  return row ?? null;
}

export async function listMeetings(leadId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const m = discoveryMeetings;
  return db
    .select()
    .from(m)
    .where(eq(m.leadId, leadId))
    .orderBy(desc(m.startsAt), desc(m.id));
}
export async function writeMeeting(
  leadId: number,
  target: { id: number; revision: number } | null,
  startsAt: Date,
  details: typeof discoveryMeetings.$inferSelect.details,
) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const m = discoveryMeetings;
  try {
    const [row] = target
      ? await db
          .update(m)
          .set({
            startsAt,
            details,
            revision: target.revision + 1,
            updatedAt: sql`now()`,
          })
          .where(
            and(
              eq(m.leadId, leadId),
              eq(m.id, target.id),
              eq(m.revision, target.revision),
            ),
          )
          .returning()
      : await db
          .insert(m)
          .values({ leadId, startsAt, details })
          .onConflictDoNothing()
          .returning();
    return row ?? null;
  } catch (err) {
    const e = err as { code?: string; cause?: { code?: string } };
    if ((e?.cause?.code ?? e?.code) === "23505") return null;
    throw err;
  }
}

export async function quoteVersions(leadId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  return db
    .select()
    .from(proposals)
    .where(eq(proposals.leadId, leadId))
    .orderBy(desc(proposals.version));
}
export async function appendQuote(
  leadId: number,
  base: number,
  snapshot: typeof proposals.$inferSelect.snapshot,
) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const [last] = await db
    .select({ v: proposals.version })
    .from(proposals)
    .where(eq(proposals.leadId, leadId))
    .orderBy(desc(proposals.version))
    .limit(1);
  if ((last?.v ?? 0) !== base) return null;
  const [row] = await db
    .insert(proposals)
    .values({ leadId, version: base + 1, snapshot })
    .onConflictDoNothing()
    .returning();
  return row ?? null;
}
export async function approveQuote(leadId: number, id: number, owner: string) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const p = proposals;
  const [row] = await db
    .update(p)
    .set({ approvedBy: owner, approvedAt: sql`now()` })
    .where(
      and(
        eq(p.id, id),
        eq(p.leadId, leadId),
        sql`${p.approvedAt} IS NULL`,
        sql`${p.version}=(select max(version) from proposal_versions where lead_id=${leadId})`,
        sql`(${p.snapshot}->'quote'->>'validUntil')::date >= (now() at time zone 'Asia/Kolkata')::date`,
      ),
    )
    .returning();
  return row ?? null;
}
export async function clientDirectory() {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  return db
    .select({
      id: clients.id,
      leadId: clients.leadId,
      organization: sql<string>`${clients.details}->>'organization'`,
      state: sql<string>`${clients.details}->>'state'`,
    })
    .from(clients)
    .orderBy(desc(clients.id));
}
export async function readClient(leadId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const [row] = await db
    .select({
      id: clients.id,
      revision: clients.revision,
      details: clients.details,
      acceptance: clients.acceptance,
      createdAt: clients.createdAt,
      version: proposals.version,
    })
    .from(clients)
    .innerJoin(proposals, eq(clients.proposalId, proposals.id))
    .where(eq(clients.leadId, leadId));
  return row || null;
}
export async function convertClient(
  input: Pick<
    typeof clients.$inferInsert,
    | "leadId"
    | "proposalId"
    | "leadRevision"
    | "acceptance"
    | "details"
    | "convertedBy"
  >,
) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  try {
    const [row] = await db
      .insert(clients)
      .values(input)
      .onConflictDoNothing()
      .returning({ id: clients.id });
    return row ?? null;
  } catch (error) {
    const e = error as { code?: string; cause?: { code?: string } };
    if ([e?.cause?.code, e?.code].includes("23514")) return null;
    throw error;
  }
}
export async function updateClient(input: {
  id: number;
  revision: number;
  details: typeof clients.$inferSelect.details;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const [row] = await db
    .update(clients)
    .set({
      details: input.details,
      revision: input.revision + 1,
      updatedAt: sql`now()`,
    })
    .where(and(eq(clients.id, input.id), eq(clients.revision, input.revision)))
    .returning({ id: clients.id });
  return row ?? null;
}
export async function projectList() {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  return db
    .select({
      id: projects.id,
      clientId: clients.id,
      organization: sql<string>`${clients.details}->>'organization'`,
      plan: projects.plan,
      revision: projects.revision,
    })
    .from(projects)
    .innerJoin(clients, eq(clients.id, projects.clientId))
    .orderBy(desc(projects.updatedAt));
}
export async function projectSource(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const [source] = await db
    .select({
      clientId: clients.id,
      leadId: clients.leadId,
      organization: sql<string>`${clients.details}->>'organization'`,
      state: sql<string>`${clients.details}->>'state'`,
      version: proposals.version,
      quote: proposals.snapshot,
    })
    .from(clients)
    .innerJoin(proposals, eq(proposals.id, clients.proposalId))
    .where(eq(clients.id, id));
  return source ?? null;
}
export async function projectLog(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  return db
    .select()
    .from(activity)
    .where(eq(activity.projectId, id))
    .orderBy(desc(activity.revision))
    .limit(30);
}
export async function writeProject(
  clientId: number,
  target: { id: number; revision: number } | null,
  plan: typeof projects.$inferSelect.plan,
  editor: string,
) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  try {
    const [saved] = target
      ? await db
          .update(projects)
          .set({
            plan,
            editor,
            revision: target.revision + 1,
            updatedAt: sql`now()`,
          })
          .where(
            and(
              eq(projects.id, target.id),
              eq(projects.clientId, clientId),
              eq(projects.revision, target.revision),
            ),
          )
          .returning({ id: projects.id, revision: projects.revision })
      : await db
          .insert(projects)
          .values({ clientId, plan, editor })
          .returning({ id: projects.id, revision: projects.revision });
    return saved ?? null;
  } catch (error) {
    const e = error as { code?: string; cause?: { code?: string } };
    if (["23505", "23514"].includes(e?.cause?.code ?? e?.code ?? ""))
      return null;
    throw error;
  }
}
import { parts } from "../shared/invoice.js";
export async function billingSource(projectId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const [r] = await db
    .select({
      project: projects.plan,
      projectRevision: projects.revision,
      client: clients.details,
      clientRevision: clients.revision,
      proposalId: proposals.id,
      leadId: clients.leadId,
      version: proposals.version,
      snapshot: proposals.snapshot,
      approved: proposals.approvedAt,
    })
    .from(projects)
    .innerJoin(clients, eq(projects.clientId, clients.id))
    .innerJoin(proposals, eq(clients.proposalId, proposals.id))
    .where(eq(projects.id, projectId));
  if (
    !r?.approved ||
    r.project.phase === "Cancelled" ||
    r.client.state !== "Active"
  )
    return null;
  const q = r.snapshot.quote;
  return {
    projectRevision: r.projectRevision,
    clientRevision: r.clientRevision,
    proposalId: r.proposalId,
    parts: parts(r.snapshot),
    bill: {
      project: r.project.title,
      brand: q.brand,
      sender: q.sender,
      organization: r.client.organization,
      address: r.client.address,
      taxId: r.client.taxId,
      email: r.client.billingEmail,
      quoteRef: "AAH-" + r.leadId + "-V" + r.version,
      terms: q.terms,
      discountRate: q.discount,
      gstRate: q.gst,
    },
  };
}
export async function issueInvoice(
  input: {
    projectId: number;
    proposalId: number;
    projectRevision: number;
    clientRevision: number;
    milestone: number;
    due: string;
  },
  issued: string,
  actor: string,
) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const r = await billingSource(input.projectId);
  if (
    !r ||
    r.proposalId !== input.proposalId ||
    r.clientRevision !== input.clientRevision ||
    r.projectRevision !== input.projectRevision
  )
    return null;
  const part = r.parts[input.milestone];
  if (!part || part.total <= 0) return null;
  const [row] = await db
    .insert(invoices)
    .values({
      projectId: input.projectId,
      proposalId: r.proposalId,
      milestone: input.milestone,
      issued,
      due: input.due,
      snapshot: { ...r.bill, part },
      total: part.total,
      createdBy: actor,
    })
    .onConflictDoNothing()
    .returning({ id: invoices.id });
  return row ?? null;
}
export async function invoiceList() {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  return db.select().from(invoices).orderBy(desc(invoices.id));
}
export async function billHistory(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  return db
    .select()
    .from(receipts)
    .where(eq(receipts.invoiceId, id))
    .orderBy(desc(receipts.id));
}
export async function addReceipt(
  input: Omit<typeof receipts.$inferInsert, "id" | "recordedAt">,
) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  try {
    const [row] = await db
      .insert(receipts)
      .values(input)
      .onConflictDoNothing()
      .returning({ id: receipts.id });
    return row ?? null;
  } catch (error) {
    const e = error as { code?: string; cause?: { code?: string } };
    if (["23514", "23503"].includes(e?.cause?.code ?? e?.code ?? ""))
      return null;
    throw error;
  }
}
async function ledger() {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  return db;
}
export async function financials(month: string) {
  const db = await ledger();
  const within = (d: unknown) =>
    sql`${d} between ${month + "-01"}::date and ${dueOn(month, "31")}::date`;
  const [suppliers, bills, sales, cash] = await db.batch([
    db.select().from(vendors).orderBy(vendors.name),
    db
      .select()
      .from(costs)
      .where(
        sql`${within(costs.incurred)} or ${within(costs.paid)} or ${costs.paid} is null or ${costs.recurring}=1`,
      )
      .orderBy(desc(costs.incurred)),
    db
      .select({
        id: invoices.id,
        date: invoices.issued,
        amount:
          sql<number>`(${invoices.snapshot}->'part'->>'taxable')::bigint`.mapWith(
            Number,
          ),
      })
      .from(invoices)
      .where(within(invoices.issued)),
    db
      .select({
        id: receipts.id,
        date: receipts.received,
        amount: receipts.amount,
      })
      .from(receipts)
      .where(within(receipts.received)),
  ]);
  return { suppliers, bills, sales, cash };
}
export async function vendorSave({
  id,
  ...values
}: {
  id?: number;
  name: string;
  contact: string;
}) {
  const db = await ledger();
  const [row] = id
    ? await db.update(vendors).set(values).where(eq(vendors.id, id)).returning()
    : await db.insert(vendors).values(values).onConflictDoNothing().returning();
  if (!row) throw new Error("Check vendor name or refresh.");
  return row;
}
export async function postCost(
  values: Omit<typeof costs.$inferInsert, "id" | "paid">,
) {
  const [row] = await (await ledger())
    .insert(costs)
    .values(values)
    .onConflictDoNothing()
    .returning();
  if (!row) throw new Error("Duplicate bill reference or monthly entry.");
  return row;
}
export async function repeatCost(input: {
  id: number;
  month: string;
  reference: string;
}) {
  const db = await ledger();
  const [base] = await db.select().from(costs).where(eq(costs.id, input.id));
  const incurred = base && dueOn(input.month, base.incurred);
  if (
    !base?.recurring ||
    incurred <= base.incurred ||
    incurred > financeToday()
  )
    throw new Error("Bill is not due.");
  const { vendor, category, description, amount, credit } = base;
  return postCost({
    vendor,
    category,
    description,
    amount,
    credit,
    incurred,
    origin: base.id,
    reference: input.reference,
    recurring: 0,
  });
}
export async function changeCost(
  id: number,
  change: { paid: string } | { recurring: number },
) {
  const [row] = await (
    await ledger()
  )
    .update(costs)
    .set(change)
    .where(
      and(
        eq(costs.id, id),
        "paid" in change
          ? sql`${costs.paid} is null and ${costs.incurred}<=${change.paid}`
          : sql`${costs.origin} is null`,
      ),
    )
    .returning();
  if (!row) throw new Error("Check payment date or refresh the bill.");
  return row;
}

import { invoiceNumber as alertNumber } from "../shared/invoice.js";
import { money as alertMoney } from "../shared/proposal.js";
export async function notificationFeed() {
  const db = await ledger();
  const today = financeToday();
  const end = new Date(Date.parse(today) + 7 * 86400000)
    .toISOString()
    .slice(0, 10);
  const [leads, plans, balances, expenses] = await db.batch([
    db
      .select({ id: c.id, name: c.fullName, due: c.followUp })
      .from(c)
      .where(and(scheduled, sql`${c.followUp}<=${end}`)),
    db
      .select({ id: projects.id, plan: projects.plan })
      .from(projects)
      .where(sql`${projects.plan}->>'phase' not in ('Cancelled','Delivered')`),
    db
      .select({
        id: invoices.id,
        due: invoices.due,
        total: invoices.total,
        paid: invoices.paid,
        organization: sql<string>`${invoices.snapshot}->>'organization'`,
      })
      .from(invoices)
      .where(
        sql`${invoices.total}>${invoices.paid} and ${invoices.due}<=${end}`,
      ),
    db
      .select({
        id: costs.id,
        name: vendors.name,
        reference: costs.reference,
        amount: costs.amount,
        date: costs.incurred,
      })
      .from(costs)
      .innerJoin(vendors, eq(vendors.id, costs.vendor))
      .where(sql`${costs.paid} is null`),
  ]);
  type Alert = {
    kind: string;
    title: string;
    date: string;
    link: string;
    draft?: string;
    state: "Blocked" | "Overdue" | "Today" | "Upcoming" | "Unpaid";
  };
  const rows: Alert[] = [];
  function push(
    kind: string,
    title: string,
    date: string,
    link: string,
    draft?: string,
    blocked = false,
  ) {
    if (date > end && !blocked) return;
    rows.push({
      kind,
      title,
      date,
      link,
      draft,
      state: blocked
        ? "Blocked"
        : date < today
          ? "Overdue"
          : date === today
            ? "Today"
            : "Upcoming",
    });
  }
  for (const l of leads)
    if (l.due) push("Follow-up", l.name, l.due, "/admin/leads/" + l.id);
  for (const { id, plan } of plans) {
    const link = "/admin/projects/" + id;
    push("Project", plan.title, plan.due, link);
    for (const m of plan.milestones)
      for (const t of m.tasks)
        if (t.status !== "Done")
          push(
            "Task",
            [plan.title, m.title, t.title, t.owner].filter(Boolean).join(" · "),
            t.due,
            link,
            undefined,
            t.status === "Blocked",
          );
  }
  for (const b of balances) {
    const ref = alertNumber(b.id),
      balance = alertMoney(b.total - b.paid);
    push(
      "Invoice",
      b.organization + " · " + ref + " · " + balance,
      b.due,
      "/admin/invoices",
      "Hello " +
        b.organization +
        ", our records show an outstanding balance of " +
        balance +
        " on invoice " +
        ref +
        " (due " +
        b.due +
        "). Could you confirm the payment date or share the transaction reference if already paid? Thank you.",
    );
  }
  for (const x of expenses)
    rows.push({
      kind: "Expense",
      title: x.name + " · " + x.reference + " · " + alertMoney(x.amount),
      date: x.date,
      state: "Unpaid",
      link: "/admin/finance",
    });
  const order = ["Blocked", "Overdue", "Today", "Unpaid", "Upcoming"];
  return {
    today,
    end,
    rows: rows.sort(
      (a, b) =>
        order.indexOf(a.state) - order.indexOf(b.state) ||
        a.date.localeCompare(b.date) ||
        a.title.localeCompare(b.title),
    ),
  };
}
