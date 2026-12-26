import { and, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { users, teamAccess as grants, projects } from "../drizzle/schema.js";
import { roles, type Role, type TeamRole } from "../shared/access.js";
import { ENV } from "./_core/env.js";
import { getDb } from "./db.js";
import { active } from "./founderPassword.js";
async function connection() {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
  return db;
}
type Identity =
  | { role?: string; id?: number; openId?: string }
  | null
  | undefined;
export function enabled() {
  return process.env.ENABLE_TEAM_ACCESS === "true" && !!ENV.ownerOpenId?.trim();
}
export async function resolveRole(
  user: Identity,
  cookie?: string,
): Promise<Role | null> {
  if (!user) return null;
  if (user.role === "admin") {
    if (!ENV.ownerOpenId?.trim() || user.openId !== ENV.ownerOpenId)
      return null;
    return (await active(cookie)) ? "Founder" : null;
  }
  if (
    !enabled() ||
    user.role !== "user" ||
    !user.id ||
    !user.openId ||
    user.openId === ENV.ownerOpenId
  )
    return null;
  const [row] = await (
    await connection()
  )
    .select({ role: grants.teamRole })
    .from(grants)
    .innerJoin(users, eq(users.id, grants.userId))
    .where(
      and(
        eq(users.role, "user"),
        eq(users.id, user.id),
        eq(users.openId, user.openId),
        eq(grants.subject, user.openId),
      ),
    );
  return roles.find((r) => r === row?.role) ?? null;
}
export async function directory() {
  const rows = await (
    await connection()
  )
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      subject: users.openId,
      role: grants.teamRole,
    })
    .from(users)
    .leftJoin(
      grants,
      and(eq(users.id, grants.userId), eq(users.openId, grants.subject)),
    )
    .where(eq(users.role, "user"))
    .orderBy(users.id);
  return {
    enabled: enabled(),
    rows: rows.filter((r) => r.subject !== ENV.ownerOpenId),
  };
}
export async function assign(input: {
  id: number;
  subject: string;
  role: TeamRole | null;
}) {
  const db = await connection();
  if (input.role === null) {
    await db
      .delete(grants)
      .where(
        and(eq(grants.userId, input.id), eq(grants.subject, input.subject)),
      );
    return;
  }
  if (!enabled() || input.subject === ENV.ownerOpenId)
    throw new TRPCError({ code: "FORBIDDEN" });
  const [target] = await db
    .select({ id: users.id })
    .from(users)
    .where(
      and(
        eq(users.role, "user"),
        eq(users.id, input.id),
        eq(users.openId, input.subject),
      ),
    );
  if (!target) throw new TRPCError({ code: "CONFLICT" });
  await db
    .insert(grants)
    .values({ userId: input.id, subject: input.subject, teamRole: input.role })
    .onConflictDoUpdate({
      target: grants.userId,
      set: { subject: input.subject, teamRole: input.role },
    });
}
export async function summary() {
  const { sql } = await import("drizzle-orm");
  return (await connection())
    .select({
      id: projects.id,
      title: sql<string>`${projects.plan}->>'title'`,
      phase: sql<string>`${projects.plan}->>'phase'`,
      due: sql<string>`${projects.plan}->>'due'`,
    })
    .from(projects)
    .orderBy(projects.id);
}
