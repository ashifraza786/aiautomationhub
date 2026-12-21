import { parse } from "dotenv";
import { readFileSync } from "node:fs";
import { and, eq, desc, gte, count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import {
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
  status?: "all" | "new" | "contacted" | "closed";
  source?: "all" | "legacy" | "contact" | "consultation";
} = {}) {
  const db = await getDb();

  if (!db) throw new Error("Database not available");

  const where = and(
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
    db.select({ count: count() }).from(contactSubmissions),

    db
      .select({ count: count() })
      .from(contactSubmissions)
      .where(gte(contactSubmissions.createdAt, startOfToday)),

    db
      .select({ count: count() })
      .from(contactSubmissions)
      .where(gte(contactSubmissions.createdAt, startOfWeek)),

    db
      .select({ count: count() })
      .from(contactSubmissions)
      .where(gte(contactSubmissions.createdAt, startOfMonth)),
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
) {
  const db = await getDb();

  if (!db) throw new Error("Database not available");

  const [row] = await db
    .update(contactSubmissions)
    .set({ status })
    .where(
      and(
        eq(contactSubmissions.id, id),
        eq(contactSubmissions.status, previous),
      ),
    )
    .returning({
      id: contactSubmissions.id,
      status: contactSubmissions.status,
    });

  return row;
}
