import { sql } from "drizzle-orm";
import {
  integer,
  bigint,
  jsonb,
  uniqueIndex,
  pgEnum,
  numeric,
  date,
  index,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
export const roleEnum = pgEnum("role", ["user", "admin"]);

export const users = pgTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: roleEnum("role").default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Contact form submissions table for AIAutomationHub
 */
export const leadStatus = pgEnum("lead_status", [
  "new",
  "contacted",
  "qualified",
  "discovery",
  "proposal_sent",
  "negotiation",
  "won",
  "lost",
  "on_hold",
  "closed",
]);
export const leadSource = pgEnum("lead_source", [
  "legacy",
  "contact",
  "consultation",
  "manual",
]);
export const contactSubmissions = pgTable(
  "contact_submissions",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    fullName: varchar("fullName", { length: 255 }).notNull(),
    email: varchar("email", { length: 320 }).notNull(),
    phone: varchar("phone", { length: 20 }).notNull(),
    company: varchar("company", { length: 255 }),
    requirements: text("requirements").notNull(),
    moderation: text("moderation").notNull().default("inbox"),
    moderationReason: text("moderation_reason"),
    moderationVersion: integer("moderation_version").notNull().default(0),
    attribution: jsonb("website_attribution").$type<
      import("../shared/attribution.js").Attribution
    >(),
    status: leadStatus("status").default("new").notNull(),
    dealInr: numeric("deal_inr", { precision: 14, scale: 2 }),
    followUp: date("follow_up"),
    lossReason: text("loss_reason"),
    changeNote: text("change_note"),
    industry: varchar("industry", { length: 120 }),
    acquisition: varchar("acquisition", { length: 60 }),
    sourceUrl: text("source_url"),
    assessment: jsonb("assessment").$type<(number | null)[]>(),
    revision: integer("revision").notNull().default(0),
    source: leadSource("source").default("legacy").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (t) => [
    index("enquiry_queue").on(t.moderation, t.id),
    index("enquiry_email").on(sql`lower(trim(${t.email}))`),
    index("enquiry_phone").on(sql`regexp_replace(${t.phone},'[^0-9]','','g')`),
    uniqueIndex("manual_lead_email")
      .on(sql`lower(trim(${t.email}))`)
      .where(sql`${t.acquisition} IS NOT NULL`),
    uniqueIndex("manual_lead_phone")
      .on(sql`regexp_replace(${t.phone},'[^0-9]','','g')`)
      .where(sql`${t.acquisition} IS NOT NULL`),
  ],
);

export type ContactSubmission = typeof contactSubmissions.$inferSelect;
export type InsertContactSubmission = typeof contactSubmissions.$inferInsert;

export const leadChanges = pgTable(
  "lead_changes",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    leadId: integer("lead_id")
      .notNull()
      .references(() => contactSubmissions.id, { onDelete: "cascade" }),
    previous: leadStatus("previous").notNull(),
    status: leadStatus("status").notNull(),
    note: text("note"),
    reason: text("reason"),
    dealInr: numeric("deal_inr", { precision: 14, scale: 2 }),
    followUp: date("follow_up"),
    changedAt: timestamp("changed_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("lead_changes_lookup").on(t.leadId, t.id)],
);

export const leadResearch = pgTable("lead_research", {
  contacts:
    jsonb("lead_contacts").$type<
      import("../shared/leadContacts.js").LeadPerson[]
    >(),
  companyBrief:
    jsonb("company_brief").$type<
      import("../shared/companyBrief.js").CompanyBrief
    >(),
  leadId: integer("lead_id")
    .primaryKey()
    .references(() => contactSubmissions.id, { onDelete: "cascade" }),
  revision: integer("revision").notNull().default(1),
  website: text("website").notNull(),
  problem: text("problem").notNull(),
  opportunity: text("opportunity").notNull(),
  service: text("service").notNull(),
  decisionMaker: text("decision_maker").notNull(),
  decisionRole: text("decision_role").notNull(),
  evidence: jsonb("evidence")
    .$type<{ url: string; finding: string; verifiedOn: string | null }[]>()
    .notNull(),
  draft: text("draft").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

import type { Brief } from "../shared/discovery.js";
export const discoveryMeetings = pgTable(
  "discovery_meetings",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    leadId: integer("lead_id")
      .notNull()
      .references(() => contactSubmissions.id, { onDelete: "cascade" }),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    revision: integer("revision").notNull().default(1),
    details: jsonb("details").$type<Brief>().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex("discovery_slot")
      .on(t.leadId, t.startsAt)
      .where(sql`${t.details}->>'status' <> 'Cancelled'`),
  ],
);
import type { Proposal } from "../shared/proposal.js";
export const proposals = pgTable(
  "proposal_versions",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    leadId: integer("lead_id")
      .notNull()
      .references(() => contactSubmissions.id, { onDelete: "restrict" }),
    version: integer("version").notNull(),
    snapshot: jsonb("snapshot")
      .$type<{
        quote: Proposal;
        amounts: ReturnType<typeof import("../shared/proposal.js").totals>;
      }>()
      .notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    approvedBy: text("approved_by"),
  },
  (t) => [uniqueIndex("proposal_version_key").on(t.leadId, t.version)],
);
import type { Account, Acceptance } from "../shared/clientAccount.js";
export const clients = pgTable("crm_clients", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  leadId: integer("lead_id")
    .notNull()
    .unique()
    .references(() => contactSubmissions.id, { onDelete: "restrict" }),
  proposalId: integer("proposal_id")
    .notNull()
    .unique()
    .references(() => proposals.id, { onDelete: "restrict" }),
  leadRevision: integer("lead_revision").notNull(),
  acceptance: jsonb("acceptance").$type<Acceptance>().notNull(),
  convertedBy: text("converted_by").notNull(),
  details: jsonb("details").$type<Account>().notNull(),
  revision: integer("revision").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
import type { Plan } from "../shared/project.js";
export const projects = pgTable(
  "delivery_projects",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    clientId: integer("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "restrict" }),
    plan: jsonb("plan").$type<Plan>().notNull(),
    revision: integer("revision").notNull().default(1),
    editor: text("editor").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("project_client_title").on(
      t.clientId,
      sql`lower(trim(${t.plan}->>'title'))`,
    ),
  ],
);
export const activity = pgTable(
  "project_activity",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    projectId: integer("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "restrict" }),
    revision: integer("revision").notNull(),
    snapshot: jsonb("snapshot").$type<Plan>().notNull(),
    editor: text("editor").notNull(),
    savedAt: timestamp("saved_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("project_activity_project_id_revision_key").on(
      t.projectId,
      t.revision,
    ),
  ],
);
import type { Bill } from "../shared/invoice.js";
export const invoices = pgTable(
  "project_invoices",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    projectId: integer("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "restrict" }),
    proposalId: integer("proposal_id")
      .notNull()
      .references(() => proposals.id, { onDelete: "restrict" }),
    milestone: integer("milestone").notNull(),
    issued: date("issued").notNull(),
    due: date("due").notNull(),
    snapshot: jsonb("snapshot").$type<Bill>().notNull(),
    total: bigint("total", { mode: "number" }).notNull(),
    paid: bigint("paid", { mode: "number" }).notNull().default(0),
    createdBy: text("created_by").notNull(),
  },
  (t) => [
    uniqueIndex("project_invoices_proposal_id_milestone_key").on(
      t.proposalId,
      t.milestone,
    ),
  ],
);
export const receipts = pgTable(
  "invoice_receipts",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    invoiceId: integer("invoice_id")
      .notNull()
      .references(() => invoices.id, { onDelete: "restrict" }),
    amount: bigint("amount", { mode: "number" }).notNull(),
    received: date("received").notNull(),
    method: text("method").notNull(),
    reference: text("reference").notNull().unique(),
    recordedBy: text("recorded_by").notNull(),
    recordedAt: timestamp("recorded_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("receipt_lookup").on(t.invoiceId, t.id)],
);
export const vendors = pgTable(
  "finance_vendors",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    name: text("name").notNull(),
    contact: text("contact").notNull(),
  },
  (t) => [uniqueIndex("vendor_name").on(sql`lower(${t.name})`)],
);
export const costs = pgTable(
  "finance_costs",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    vendor: integer("vendor")
      .notNull()
      .references(() => vendors.id),
    category: text("category").notNull(),
    description: text("description").notNull(),
    reference: text("reference").notNull(),
    amount: bigint("amount", { mode: "number" }).notNull(),
    credit: bigint("credit", { mode: "number" }).notNull(),
    incurred: date("incurred").notNull(),
    paid: date("paid"),
    recurring: integer("recurring").notNull(),
    origin: integer("origin").references(
      (): import("drizzle-orm/pg-core").AnyPgColumn => costs.id,
    ),
  },
  (t) => [
    uniqueIndex("vendor_bill").on(t.vendor, t.reference),
    uniqueIndex("recurring_bill").on(t.origin, t.incurred),
  ],
);

export type FounderDevice = {
  id: string;
  label: string;
  created: number;
  seen: number;
  expires: number;
};
export const founderPassword = pgTable("founder_password", {
  hashes: jsonb("recovery_hashes").$type<string[]>().notNull().default([]),
  ticket: text("recovery_ticket"),
  factor: text("recovery_factor"),
  match: text("recovery_match"),
  deadline: timestamp("recovery_until", { withTimezone: true }),
  devices: jsonb("devices")
    .$type<Record<string, FounderDevice>>()
    .notNull()
    .default({}),
  pendingDevice: text("pending_device"),
  secret: text("mfa_secret"),
  pending: text("mfa_pending"),
  until: timestamp("mfa_until", { withTimezone: true }),
  step: integer("mfa_step").notNull().default(-1),
  id: integer("id").primaryKey(),
  verifier: text("verifier").notNull(),
  sessionDigest: text("session_digest"),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
});

export const teamAccess = pgTable("team_access", {
  userId: integer("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  subject: varchar("subject", { length: 64 }).notNull(),
  teamRole: text("team_role").notNull(),
});
export const securityEvents = pgTable(
  "security_events",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    occurredAt: timestamp("occurred_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    category: text("category").notNull(),
    event: text("event").notNull(),
    outcome: text("outcome").notNull(),
    detail: text("detail"),
  },
  (t) => [index("security_recent").on(t.category, t.outcome, t.occurredAt)],
);

export const enquiryReviews = pgTable(
  "enquiry_reviews",
  {
    enquiryId: integer("enquiry_id")
      .primaryKey()
      .references(() => contactSubmissions.id),
    parentId: integer("parent_id").references(() => contactSubmissions.id),
    decision: text("decision").notNull(),
    version: integer("version").notNull().default(1),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("enquiry_parent").on(t.parentId)],
);

export const enquiryLimits = pgTable(
  "enquiry_limits",
  {
    bucket: text("bucket").primaryKey(),
    started: timestamp("started", { withTimezone: true })
      .notNull()
      .defaultNow(),
    hits: integer("hits").notNull().default(1),
  },
  (t) => [index("enquiry_limit_age").on(t.started)],
);

export const ownership = pgTable(
  "enquiry_ownership",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    leadId: integer("lead_id")
      .notNull()
      .references(() => contactSubmissions.id),
    version: integer("version").notNull(),
    ownerId: integer("owner_id"),
    ownerName: text("owner_name"),
    changedBy: text("changed_by").notNull(),
    note: text("note").notNull(),
    changedAt: timestamp("changed_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("ownership_version").on(t.leadId, t.version)],
);
export const enquiryEvents = pgTable(
  "enquiry_events",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    leadId: integer("lead_id")
      .notNull()
      .references(() => contactSubmissions.id),
    kind: text("kind").notNull(),
    title: text("title").notNull(),
    ownerId: integer("owner_id"),
    happenedAt: timestamp("happened_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("enquiry_event_lead").on(t.leadId, t.id)],
);
export const enquiryReads = pgTable(
  "enquiry_reads",
  {
    reader: text("reader").notNull(),
    eventId: integer("event_id")
      .notNull()
      .references(() => enquiryEvents.id, { onDelete: "cascade" }),
    readAt: timestamp("read_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("enquiry_read_once").on(t.reader, t.eventId)],
);
