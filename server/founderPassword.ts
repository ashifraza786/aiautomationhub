import { randomBytes, createHash, scrypt, timingSafeEqual } from "node:crypto";
import { and, eq, gt, sql } from "drizzle-orm";
import { founderPassword as table } from "../drizzle/schema.js";
import { getDb } from "./db.js";
const secure = process.env.NODE_ENV === "production";
export const cookieName = secure ? "__Host-hubFounder" : "hubFounderDev";
export const cookieOptions = {
  secure,
  httpOnly: true,
  sameSite: "strict" as const,
  path: "/",
};
export const lifetime = 8 * 60 * 60 * 1000;
async function db() {
  const conn = await getDb();
  if (!conn) throw new Error("Authentication unavailable");
  return conn;
}
function derive(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(
      password,
      salt,
      64,
      { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
      (error, key) => (error ? reject(error) : resolve(key)),
    ),
  );
}
export async function encode(password: string) {
  if (password.trim().length < 15 || password.length > 128)
    throw new Error("Choose 15–128 characters");
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + (await derive(password, salt)).toString("hex");
}
async function verify(password: string) {
  const [row] = await (await db())
    .select({ value: table.verifier })
    .from(table)
    .where(eq(table.id, 1));
  if (!row || !/^\w{32}:[a-f0-9]{128}$/.test(row.value)) return null;
  const [salt, key] = row.value.split(":");
  return timingSafeEqual(await derive(password, salt), Buffer.from(key, "hex"))
    ? row.value
    : null;
}
const digest = (token: string) =>
  createHash("sha256").update(token).digest("hex");
function deviceKey(header?: string) {
  const token = header
    ?.split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith(cookieName + "="))
    ?.slice(cookieName.length + 1);
  return token && /^[a-f0-9]{64}$/.test(token) ? digest(token) : null;
}
const nowMs = sql`floor(extract(epoch from now())*1000)::bigint`;
function current(header?: string) {
  const key = deviceKey(header);
  if (!key) return null;
  return and(
    eq(table.id, 1),
    sql`(${table.devices}->${key}::text->>'expires')::bigint > ${nowMs}`,
  );
}
function label(agent: string) {
  const browser = /Edg/.test(agent)
    ? "Edge"
    : /Firefox|FxiOS/.test(agent)
      ? "Firefox"
      : /Chrome|CriOS/.test(agent)
        ? "Chrome"
        : /Safari/.test(agent)
          ? "Safari"
          : "Browser";
  const platform = /Android/.test(agent)
    ? "Android"
    : /iPhone|iPad/.test(agent)
      ? "iOS"
      : /Windows/.test(agent)
        ? "Windows"
        : /Macintosh/.test(agent)
          ? "macOS"
          : /Linux/.test(agent)
            ? "Linux"
            : "Unknown OS";
  return browser + " · " + platform;
}
export async function active(header?: string) {
  const clause = current(header),
    key = deviceKey(header);
  if (!clause || !key) return false;
  const conn = await db();
  const due = sql`(${table.devices}->${key}::text->>'seen')::bigint <= ${nowMs}-60000`;
  const [row] = await conn
    .select({ refresh: sql<boolean>`${due}` })
    .from(table)
    .where(clause);
  if (!row) return false;
  if (row.refresh)
    await conn
      .update(table)
      .set({
        devices: sql`jsonb_set(${table.devices},array[${key}::text,'seen'],to_jsonb(${nowMs}))`,
      })
      .where(and(clause, due));
  return true;
}
export async function listDevices(header?: string) {
  const clause = current(header);
  if (!clause) return [];
  const [row] = await (
    await db()
  )
    .select({
      devices: table.devices,
      now: sql<number>`${nowMs}`.mapWith(Number),
    })
    .from(table)
    .where(clause);
  if (!row) return [];
  return Object.entries(row.devices)
    .filter(([, d]) => d.expires > row.now)
    .map(([key, d]) => ({
      id: d.id,
      label: d.label,
      seen: d.seen,
      created: d.created,
      expires: d.expires,
      current: key === deviceKey(header),
    }))
    .sort((a, b) => Number(b.current) - Number(a.current) || b.seen - a.seen);
}
export async function revoke(header: string | undefined, id: string) {
  const clause = current(header),
    key = deviceKey(header);
  if (!clause || !key) return false;
  const all = id === "all";
  const result = await (
    await db()
  )
    .update(table)
    .set(
      all
        ? cleared
        : {
            devices: sql`(select coalesce(jsonb_object_agg(k,v),'{}'::jsonb) from jsonb_each(${table.devices}) as d(k,v) where k=${key} or v->>'id'<>${id})`,
          },
    )
    .where(
      and(
        clause,
        all
          ? undefined
          : sql`exists(select 1 from jsonb_each(${table.devices}) as d(k,v) where k<>${key} and v->>'id'=${id})`,
      ),
    )
    .returning({ id: table.id });
  return result.length === 1;
}
export async function signIn(
  password: string,
  code: string,
  start: () => Promise<boolean>,
  agent = "",
) {
  const verifier = await verify(password);
  if (!verifier) return null;
  const conn = await db();
  const [row] = await conn
    .select({ secret: table.secret })
    .from(table)
    .where(and(eq(table.id, 1), eq(table.verifier, verifier)));
  if (!row) return null;
  if (row.secret !== null) {
    const step = validStep(row.secret, code);
    if (step === null) return null;
    const consumed = await conn
      .update(table)
      .set({ step })
      .where(
        and(
          eq(table.id, 1),
          eq(table.verifier, verifier),
          eq(table.secret, row.secret),
          lt(table.step, step),
        ),
      )
      .returning({ id: table.id });
    if (!consumed.length) return null;
  }
  if (!(await start())) return null;
  const token = randomBytes(32).toString("hex");
  const result = await (
    await db()
  )
    .update(table)
    .set({
      pending: null,
      until: null,
      pendingDevice: null,
      devices: sql`(select coalesce(jsonb_object_agg(k,v),'{}'::jsonb) from (select k,v from jsonb_each(${table.devices}) as d(k,v) where (v->>'expires')::bigint>${nowMs} order by (v->>'created')::bigint desc limit 9) kept)
|| jsonb_build_object(${digest(token)}::text,jsonb_build_object('id',${randomBytes(16).toString("hex")}::text,'label',${label(agent)}::text,'created',${nowMs},'seen',${nowMs},'expires',${nowMs}+${lifetime}::bigint))`,
    })
    .where(
      and(
        eq(table.id, 1),
        eq(table.verifier, verifier),
        row.secret === null
          ? isNull(table.secret)
          : eq(table.secret, row.secret),
      ),
    )
    .returning({ id: table.id });
  return result.length ? token : null;
}
const cancelRecovery = {
  ticket: null,
  factor: null,
  match: null,
  deadline: null,
};
const cleared = {
  ...cancelRecovery,
  devices: {},
  pendingDevice: null,
  pending: null,
  until: null,
  sessionDigest: null,
  expiresAt: null,
};
export async function signOut(header?: string) {
  const clause = current(header);
  if (clause)
    await (
      await db()
    )
      .update(table)
      .set({ devices: sql`${table.devices} - ${deviceKey(header)}::text` })
      .where(clause);
}
export async function change(
  header: string | undefined,
  old: string,
  password: string,
) {
  const clause = current(header);
  if (!clause || old === password) return false;
  const verifier = await verify(old);
  if (!verifier) return false;
  const result = await (
    await db()
  )
    .update(table)
    .set({ ...cleared, verifier: await encode(password) })
    .where(and(clause, eq(table.verifier, verifier)))
    .returning({ id: table.id });
  return result.length === 1;
}

import { createCipheriv, createDecipheriv } from "node:crypto";
import { isNull, lt } from "drizzle-orm";
import { TOTP, Secret } from "otpauth";
import QRCode from "qrcode";
function encryptionKey() {
  const k = process.env.FOUNDER_MFA_KEY;
  if (!k || !/^[a-f0-9]{64}$/i.test(k))
    throw new Error("MFA configuration unavailable");
  return Buffer.from(k, "hex");
}
function seal(secret: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const data = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64");
}
function openSecret(value: string) {
  const bytes = Buffer.from(value, "base64");
  const cipher = createDecipheriv(
    "aes-256-gcm",
    encryptionKey(),
    bytes.subarray(0, 12),
  );
  cipher.setAuthTag(bytes.subarray(12, 28));
  return Buffer.concat([
    cipher.update(bytes.subarray(28)),
    cipher.final(),
  ]).toString("utf8");
}
function otp(secret: string) {
  return new TOTP({
    issuer: "AI Automation Hub",
    label: "Founder",
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret: Secret.fromBase32(secret),
  });
}
function validStep(value: string, token: string) {
  if (!/^\d{6}$/.test(token)) return null;
  const timestamp = Date.now();
  const delta = otp(openSecret(value)).validate({
    token,
    timestamp,
    window: 1,
  });
  return delta === null ? null : Math.floor(timestamp / 30000) + delta;
}
export async function mfaEnabled() {
  const [row] = await (
    await db()
  )
    .select({ enabled: sql<boolean>`${table.secret} is not null` })
    .from(table)
    .where(eq(table.id, 1));
  return row?.enabled;
}
export async function beginMfa(header: string | undefined, password: string) {
  const clause = current(header);
  if (!clause) return null;
  const verifier = await verify(password);
  if (!verifier) return null;
  const secret = new Secret({ size: 20 }).base32;
  const pending = seal(secret);
  const qr = await QRCode.toDataURL(otp(secret).toString(), {
    width: 320,
    margin: 4,
  });
  const result = await (
    await db()
  )
    .update(table)
    .set({
      pendingDevice: deviceKey(header),
      pending,
      until: sql`now()+interval '5 minutes'`,
    })
    .where(and(clause, eq(table.verifier, verifier), isNull(table.secret)))
    .returning({ id: table.id });
  return result.length ? qr : null;
}
export async function confirmMfa(header: string | undefined, code: string) {
  const clause = current(header);
  if (!clause) return false;
  const eligible = and(
    eq(table.pendingDevice, deviceKey(header)!),
    clause,
    isNull(table.secret),
    gt(table.until, sql`now()`),
  );
  const [row] = await (await db())
    .select({ pending: table.pending })
    .from(table)
    .where(eligible);
  if (!row?.pending) return false;
  const step = validStep(row.pending, code);
  if (step === null) return false;
  const result = await (
    await db()
  )
    .update(table)
    .set({ ...cleared, secret: row.pending, pending: null, until: null, step })
    .where(and(eligible, eq(table.pending, row.pending)))
    .returning({ id: table.id });
  return result.length === 1;
}

function backupHash(value: string) {
  return digest("hub-backup-v1:" + value.replace(/[- ]/g, "").toLowerCase());
}
function hasBackup(hash: string) {
  return sql`${table.hashes} @> ${JSON.stringify([hash])}::jsonb`;
}
function consume(hash: string) {
  return sql`${table.hashes} - ${hash}::text`;
}
async function credential(hash?: string) {
  const [row] = await (
    await db()
  )
    .select({ verifier: table.verifier, secret: table.secret })
    .from(table)
    .where(and(eq(table.id, 1), hash ? hasBackup(hash) : undefined));
  return row;
}
function freshFactor(row: { secret: string | null }, code: string) {
  if (row.secret === null)
    return code === "" ? { step: -1, where: isNull(table.secret) } : null;
  const step = validStep(row.secret, code);
  return step === null
    ? null
    : { step, where: and(eq(table.secret, row.secret), lt(table.step, step)) };
}
export async function issueCodes(
  header: string | undefined,
  password: string,
  code: string,
) {
  const clause = current(header);
  if (!clause) return null;
  const verifier = await verify(password);
  if (!verifier) return null;
  const row = await credential();
  if (!row || row.verifier !== verifier) return null;
  const proof = freshFactor(row, code);
  if (!proof) return null;
  const codes = Array.from({ length: 8 }, () =>
    randomBytes(16).toString("hex").match(/.{4}/g)!.join("-"),
  );
  const result = await (
    await db()
  )
    .update(table)
    .set({ ...cancelRecovery, hashes: codes.map(backupHash), step: proof.step })
    .where(and(clause, eq(table.verifier, verifier), proof.where))
    .returning({ id: table.id });
  return result.length ? codes : null;
}
export async function recoverPassword(
  backup: string,
  code: string,
  password: string,
) {
  const hash = backupHash(backup);
  const row = await credential(hash);
  if (!row) return false;
  const proof = freshFactor(row, code);
  if (!proof) return false;
  const result = await (
    await db()
  )
    .update(table)
    .set({
      ...cleared,
      hashes: consume(hash),
      step: proof.step,
      verifier: await encode(password),
    })
    .where(
      and(
        eq(table.id, 1),
        eq(table.verifier, row.verifier),
        hasBackup(hash),
        proof.where,
      ),
    )
    .returning({ id: table.id });
  return result.length === 1;
}
export async function replaceStart(backup: string, password: string) {
  const verifier = await verify(password);
  if (!verifier) return null;
  const hash = backupHash(backup);
  const row = await credential(hash);
  if (!row?.secret || verifier !== row.verifier) return null;
  const secret = new Secret({ size: 20 }).base32;
  const ticket = randomBytes(32).toString("hex");
  const qr = await QRCode.toDataURL(otp(secret).toString(), {
    width: 320,
    margin: 4,
  });
  const result = await (
    await db()
  )
    .update(table)
    .set({
      ticket: digest(ticket),
      match: hash,
      factor: seal(secret),
      deadline: sql`now()+interval '5 minutes'`,
    })
    .where(
      and(
        eq(table.id, 1),
        eq(table.verifier, verifier),
        eq(table.secret, row.secret),
        hasBackup(hash),
      ),
    )
    .returning({ id: table.id });
  return result.length ? { qr, ticket } : null;
}
export async function replaceFinish(ticket: string, code: string) {
  const clause = and(
    eq(table.id, 1),
    eq(table.ticket, digest(ticket)),
    gt(table.deadline, sql`now()`),
  );
  const [row] = await (await db())
    .select({ factor: table.factor, match: table.match })
    .from(table)
    .where(clause);
  if (!row?.factor || !row.match) return false;
  const step = validStep(row.factor, code);
  if (step === null) return false;
  const result = await (
    await db()
  )
    .update(table)
    .set({ ...cleared, hashes: consume(row.match), secret: row.factor, step })
    .where(and(clause, hasBackup(row.match), eq(table.factor, row.factor)))
    .returning({ id: table.id });
  return result.length === 1;
}
