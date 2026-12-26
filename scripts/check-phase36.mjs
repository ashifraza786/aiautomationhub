// Run from the project root in a dedicated Node process. No live credentials needed.
import { build } from "esbuild";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { randomBytes } from "node:crypto";
import { readFile, mkdtemp, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { TOTP } from "otpauth";
import QRCode from "qrcode";

const origin = "https://example.org";
Object.assign(process.env, {
  NODE_ENV: "production",
  ADMIN_ORIGIN: origin,
  ENABLE_TEAM_ACCESS: "true",
  FOUNDER_MFA_KEY: randomBytes(32).toString("hex"),
  ADMIN_LOGIN_KEY: randomBytes(32).toString("hex"),
});
delete process.env.DATABASE_URL;
const db = new PGlite();
const dir = await mkdtemp(resolve(".phase36-check-"));
const clock = Date.now;
let tick = clock();
let enrolled;
const fixture = {
  database: drizzle(db),
  loginOK: true,
  qr: async (uri, opts) => {
    enrolled = new TOTP({ secret: new URL(uri).searchParams.get("secret") });
    return QRCode.toDataURL(uri, opts);
  },
};
globalThis.phase36Fixture = fixture;
try {
  const routerSource = await readFile("server/routers.ts", "utf8");
  const names = routerSource.match(
    /import\s*\{([^{}]+)\}\s*from\s*["']\.\/db\.js["']/,
  )?.[1];
  assert.ok(names, "Expected named business database imports");
  const mocks = {
    db:
      "export const getDb=async()=>globalThis.phase36Fixture.database;" +
      names
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean)
        .map(
          (name) =>
            "export function " +
            name +
            '(){throw new Error("Unexpected business query")}',
        )
        .join("\n"),
    env: 'export const ENV={ownerOpenId:"test-founder"}',
    security: "export function guard(){}",
    notification:
      'export function notifyOwner(){throw new Error("No external delivery")}',
    cookies: "export const getSessionCookieOptions=()=>({maxAge:100})",
    context:
      "export const login=async(_,key)=>globalThis.phase36Fixture.loginOK && key===process.env.ADMIN_LOGIN_KEY",
    systemRouter: "export const systemRouter={}",
    trpc: 'import {initTRPC} from "@trpc/server";const t=initTRPC.create();export const router=t.router, publicProcedure=t.procedure,adminProcedure=t.procedure',
    qrcode: "export default {toDataURL:globalThis.phase36Fixture.qr}",
  };
  const outfile = resolve(dir, "isolated.mjs");
  await build({
    stdin: {
      contents:
        'export {appRouter} from "./server/routers.ts";export {encode} from "./server/founderPassword.ts";export {protectRequest} from "./server/adminPolicy.ts"',
      resolveDir: process.cwd(),
    },
    bundle: true,
    platform: "node",
    packages: "external",
    format: "esm",
    outfile,
    plugins: [
      {
        name: "isolated-auth",
        setup(b) {
          b.onResolve(
            { filter: /^(?:\.\/(?:_core\/\w+|db)\.js|qrcode)$/ },
            ({ path }) => ({
              path: path.split("/").pop().replace(/\.js$/, ""),
              namespace: "fixture",
            }),
          );
          b.onLoad({ filter: /.*/, namespace: "fixture" }, ({ path }) => {
            if (!Object.hasOwn(mocks, path)) throw Error("Unknown fixture");
            return { contents: mocks[path], resolveDir: process.cwd() };
          });
        },
      },
    ],
  });
  const { appRouter, encode, protectRequest } = await import(
    pathToFileURL(outfile).href
  );
  const headers = { origin, "sec-fetch-site": "same-origin" };
  assert.throws(() => protectRequest(headers, true, undefined), {
    code: "FORBIDDEN",
  });
  assert.throws(
    () =>
      protectRequest(
        { ...headers, origin: "https://other.example.org" },
        false,
        origin,
      ),
    { code: "FORBIDDEN" },
  );
  assert.throws(
    () =>
      protectRequest(
        { ...headers, "sec-fetch-site": "cross-site" },
        true,
        origin,
      ),
    { code: "FORBIDDEN" },
  );
  protectRequest(headers, true, origin);
  console.log("PASS origin policy");
  const responseHeaders = new Map();
  const caller = (user) =>
    appRouter.createCaller({
      req: { headers },
      user,
      res: {
        cookie: (k, v, opts) => {
          assert.ok(opts.secure && opts.httpOnly && opts.sameSite === "strict");
          headers.cookie = k + "=" + v;
        },
        clearCookie: () => {},
        setHeader: (k, v) => responseHeaders.set(k, v),
      },
    });
  const api = caller({
    role: "admin",
    id: 1,
    openId: "test-founder",
    name: "Test",
    privateValue: "hidden",
  }).auth;
  const a = randomBytes(20).toString("hex"),
    b = randomBytes(20).toString("hex");
  await db.exec(
    `create table users(id integer primary key,"openId" varchar(64),name text,email text,role text);insert into users values(2,'staff','Sam','demo@example.org','user');create table delivery_projects(id integer primary key,plan jsonb);insert into delivery_projects values(1,'{"title":"Demo","phase":"Planning","due":"2026-04-02","private":"secret"}')`,
  );
  await db.exec(`CREATE TABLE founder_password (
 id integer PRIMARY KEY CHECK (id=1),
 verifier text NOT NULL,
 session_digest text,
 expires_at timestamptz
);
`);
  await db.exec(`BEGIN;
SET LOCAL lock_timeout='5s';
ALTER TABLE founder_password
 ADD COLUMN mfa_secret text,
 ADD COLUMN mfa_pending text,
 ADD COLUMN mfa_until timestamptz,
 ADD COLUMN mfa_step integer NOT NULL DEFAULT -1;
COMMIT;
`);
  await db.exec(`BEGIN;
SET LOCAL lock_timeout='5s';
CREATE TABLE team_access (
 user_id integer PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 subject varchar(64) NOT NULL,
 team_role text NOT NULL CHECK(team_role IN ('Admin','Sales Manager','Project Manager','Accountant','Employee'))
);
COMMIT;
`);
  await db.exec(`BEGIN;
SET LOCAL lock_timeout='5s';
ALTER TABLE founder_password ADD COLUMN devices jsonb NOT NULL DEFAULT '{}'::jsonb,
 ADD COLUMN pending_device text;
UPDATE founder_password SET session_digest=NULL, expires_at=NULL, mfa_pending=NULL, mfa_until=NULL WHERE id=1;
COMMIT;
`);
  await db.exec(`BEGIN;
SET LOCAL lock_timeout='5s';
CREATE TABLE security_events (
 id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 occurred_at timestamptz NOT NULL DEFAULT now(),
 category text NOT NULL,
 event text NOT NULL,
 outcome text NOT NULL CHECK(outcome IN ('Success','Failed')),
 detail text
);
CREATE INDEX security_recent ON security_events(category,outcome,occurred_at);
CREATE FUNCTION hub_founder_events() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE device jsonb;
BEGIN
 IF NEW.verifier IS DISTINCT FROM OLD.verifier THEN
  INSERT INTO security_events(category,event,outcome) VALUES ('Password','Founder password changed','Success');
 END IF;
 IF NEW.mfa_pending IS NOT NULL AND NEW.mfa_pending IS DISTINCT FROM OLD.mfa_pending THEN
  INSERT INTO security_events(category,event,outcome) VALUES ('MFA','Authenticator setup started','Success');
 END IF;
 IF NEW.mfa_secret IS DISTINCT FROM OLD.mfa_secret THEN
  INSERT INTO security_events(category,event,outcome) VALUES ('MFA',CASE WHEN NEW.mfa_secret IS NULL THEN 'Authenticator removed' ELSE 'Authenticator configured' END,'Success');
 END IF;
 IF NEW.devices IS DISTINCT FROM OLD.devices THEN
  FOR device IN SELECT value FROM jsonb_each(NEW.devices) WHERE NOT (OLD.devices ? key) LOOP
   INSERT INTO security_events(category,event,outcome,detail) VALUES ('Login','Founder sign-in','Success',device->>'label');
  END LOOP;
  FOR device IN SELECT value FROM jsonb_each(OLD.devices) WHERE NOT (NEW.devices ? key) LOOP
   INSERT INTO security_events(category,event,outcome,detail) VALUES ('Session',CASE WHEN (device->>'expires')::bigint <= extract(epoch from now())*1000 THEN 'Expired session cleared' ELSE 'Founder session ended' END,'Success',device->>'label');
  END LOOP;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER hub_founder_audit AFTER UPDATE ON founder_password FOR EACH ROW EXECUTE FUNCTION hub_founder_events();
CREATE FUNCTION hub_team_events() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' THEN
  INSERT INTO security_events(category,event,outcome,detail) VALUES ('Role','Access revoked','Success',format('Account #%s · %s',OLD.user_id,OLD.team_role));
 ELSIF TG_OP='INSERT' THEN
  INSERT INTO security_events(category,event,outcome,detail) VALUES ('Role','Access granted','Success',format('Account #%s · %s',NEW.user_id,NEW.team_role));
 ELSIF OLD.team_role IS DISTINCT FROM NEW.team_role THEN
  INSERT INTO security_events(category,event,outcome,detail) VALUES ('Role','Role changed','Success',format('Account #%s · %s → %s',NEW.user_id,OLD.team_role,NEW.team_role));
 END IF;
 RETURN NULL;
END $$;
CREATE TRIGGER hub_team_audit AFTER INSERT OR UPDATE OR DELETE ON team_access FOR EACH ROW EXECUTE FUNCTION hub_team_events();
COMMIT;
`);
  await db.exec(`BEGIN;
SET LOCAL lock_timeout='5s';
ALTER TABLE founder_password
 ADD COLUMN recovery_hashes jsonb NOT NULL DEFAULT '[]'::jsonb,
 ADD COLUMN recovery_ticket text,
 ADD COLUMN recovery_factor text,
 ADD COLUMN recovery_until timestamptz,
 ADD COLUMN recovery_match text;
CREATE FUNCTION hub_recovery_event() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE action_name text;
BEGIN
 IF OLD.recovery_hashes IS DISTINCT FROM NEW.recovery_hashes THEN
  action_name := CASE
    WHEN NEW.verifier IS DISTINCT FROM OLD.verifier THEN 'Password recovered'
    WHEN NEW.mfa_secret IS DISTINCT FROM OLD.mfa_secret THEN 'Authenticator replaced'
    ELSE 'Backup codes issued' END;
 ELSIF NEW.recovery_ticket IS NOT NULL AND NEW.recovery_ticket IS DISTINCT FROM OLD.recovery_ticket THEN
  action_name := 'Authenticator replacement started';
 ELSE RETURN NEW;
 END IF;
 INSERT INTO security_events(category,event,outcome) VALUES ('Recovery',action_name,'Success');
 RETURN NEW;
END $$;
CREATE TRIGGER recovery_audit AFTER UPDATE ON founder_password FOR EACH ROW EXECUTE FUNCTION hub_recovery_event();
COMMIT;
`);

  await db.query("insert into founder_password(id,verifier) values (1,$1)", [
    await encode(a),
  ]);
  Date.now = () => tick;
  const login = async (code = "") =>
    (await api.login({ password: a, code })).success;
  assert.equal(await caller(null).auth.access(), null);
  assert.equal(responseHeaders.get("Cache-Control"), "private, no-store");
  fixture.loginOK = false;
  assert.equal(await login(), false);
  fixture.loginOK = true;
  assert.ok(await login());
  assert.equal(await api.access(), "Founder");
  assert.deepEqual(Object.keys(await api.me()).sort(), ["id", "name", "role"]);
  for (const mode of ["false", "true"]) {
    process.env.ENABLE_TEAM_ACCESS = mode;
    assert.equal(
      await caller({ role: "admin", openId: "other" }).auth.access(),
      null,
    );
  }
  console.log("PASS founder identity, cookie and response policy");
  const firstCookie = headers.cookie;
  headers["user-agent"] = "Chrome Android";
  assert.ok(await login());
  const secondCookie = headers.cookie;
  const items = await api.devices();
  assert.equal(items.length, 2);
  assert.equal(items[0].label, "Chrome · Android");
  assert.ok(items[0].current);
  assert.ok((await api.revokeDevice(items[1].id)).success);
  headers.cookie = firstCookie;
  assert.equal(await api.me(), null);
  headers.cookie = secondCookie;
  assert.equal((await api.devices()).length, 1);
  assert.ok((await api.revokeDevice("all")).success);
  assert.equal(await api.me(), null);
  assert.ok(await login());
  console.log("multi-device checks passed");
  assert.equal(await api.mfaStatus(), false);
  assert.equal(await api.beginMfa("wrong"), null);
  assert.ok((await api.beginMfa(a)).startsWith("data:image/png"));
  const otp = enrolled;
  const code = otp.generate();
  assert.ok((await api.confirmMfa(code)).success);
  assert.equal(await api.me(), null);
  assert.equal(await login(), false);
  assert.equal(await login(code), false);
  tick += 30000;
  const next = otp.generate();
  assert.ok(await login(next));
  assert.equal(await login(next), false);
  assert.ok(await api.mfaStatus());
  assert.equal(await api.beginMfa(a), null);
  const staff = appRouter.createCaller({
    req: {
      headers: { origin: headers.origin, "sec-fetch-site": "same-origin" },
    },
    res: { setHeader: () => {} },
    user: { id: 2, role: "user", openId: "staff" },
  });
  assert.equal((await api.team()).rows.length, 1);
  assert.equal(await staff.auth.access(), null);
  for (const role of [
    "Admin",
    "Sales Manager",
    "Project Manager",
    "Accountant",
    "Employee",
  ]) {
    await api.assign({ id: 2, subject: "staff", role });
    assert.equal(await staff.auth.access(), role);
    await assert.rejects(staff.auth.team(), { code: "FORBIDDEN" });
    await assert.rejects(
      staff.auth.assign({ id: 2, subject: "staff", role: "Admin" }),
      { code: "FORBIDDEN" },
    );
    if (!["Admin", "Accountant"].includes(role))
      await assert.rejects(staff.contact.invoices(), { code: "FORBIDDEN" });
    if (role === "Employee") {
      assert.deepEqual(Object.keys((await staff.auth.summary())[0]), [
        "id",
        "title",
        "phase",
        "due",
      ]);
      await assert.rejects(staff.contact.projects(), { code: "FORBIDDEN" });
    }
  }
  await api.assign({ id: 2, subject: "staff", role: null });
  await assert.rejects(staff.auth.summary(), { code: "FORBIDDEN" });
  console.log("MFA and team checks passed");
  await assert.rejects(staff.auth.securityAlerts(), { code: "FORBIDDEN" });
  for (let i = 0; i < 5; i++) assert.equal(await login(), false);
  assert.ok((await api.securityAlerts()).warning);
  console.log("PASS security alert threshold");
  tick += 30000;
  const pack = await api.issueCodes({ password: a, code: otp.generate() });
  assert.equal(pack.length, 8);
  tick += 30000;
  const codes = await api.issueCodes({ password: a, code: otp.generate() });
  tick += 30000;
  assert.equal(
    await api.recoverPassword({
      backup: pack[0],
      code: otp.generate(),
      password: b,
    }),
    false,
  );
  assert.equal(
    await api.recoverPassword({ backup: codes[0], code: "", password: b }),
    false,
  );
  const attempt = () =>
    api.recoverPassword({
      backup: codes[0],
      code: otp.generate(),
      password: b,
    });
  assert.equal(
    (await Promise.all([attempt(), attempt()])).filter(Boolean).length,
    1,
  );
  assert.equal(await api.me(), null);
  tick += 30000;
  assert.equal(await attempt(), false);
  assert.equal(await api.replaceStart({ password: a, backup: codes[1] }), null);
  const start = () => api.replaceStart({ password: b, backup: codes[1] });
  const expired = await start();
  await db.exec(
    "update founder_password set recovery_until=now()-interval '1 hour'",
  );
  assert.equal(
    await api.replaceFinish({ ticket: expired.ticket, code: "000000" }),
    false,
  );
  const fresh = await start();
  const row = (await db.query("select * from founder_password")).rows[0];
  assert.ok(row.mfa_secret);
  const newOtp = enrolled;
  const finish = () =>
    api.replaceFinish({ ticket: fresh.ticket, code: newOtp.generate() });
  assert.equal(await finish(), true);
  assert.equal(await finish(), false);
  assert.equal(await start(), null);
  tick += 30000;
  assert.equal(
    (await api.login({ password: b, code: newOtp.generate() })).success,
    true,
  );
  const events = await api.securityEvents({
    category: "Recovery",
    outcome: "All",
  });
  assert.ok(events.rows.find((r) => r.event === "Authenticator replaced"));
  assert.ok(events.rows.find((r) => r.event === "Password recovered"));
  for (const v of [...codes, fresh.ticket])
    assert.ok(!JSON.stringify([row, events]).includes(v));
  console.log(
    "recovery, rotation, replay, expiry, MFA, session and audit tests passed",
  );

  assert.ok((await api.changePassword({ current: b, password: a })).success);
  assert.equal(await api.me(), null);
  tick += 30000;
  assert.ok(await login(newOtp.generate()));
  await db.exec(
    "update founder_password set devices=(select jsonb_object_agg(key,value||jsonb_build_object('expires',0)) from jsonb_each(devices))",
  );
  assert.equal(await api.me(), null);
  console.log("PASS password change and session expiry");
} finally {
  Date.now = clock;
  delete globalThis.phase36Fixture;
  await db.close();
  await rm(dir, { recursive: true, force: true });
}
