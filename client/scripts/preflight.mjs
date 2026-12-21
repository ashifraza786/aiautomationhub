import "dotenv/config";
import { neon } from "@neondatabase/serverless";
const env = process.env;
let failures = 0;
function check(name, ok) {
  console.log(ok ? "PASS" : "BLOCKED", name);
  if (!ok) failures++;
}
const {
  ADMIN_ACCESS_KEY: a = "",
  ADMIN_SESSION_SECRET: b = "",
  DATABASE_URL: db = "",
} = env;
check(
  "Separate admin secrets",
  a.trim().length >= 32 && a.length <= 512 && b.trim().length >= 32 && a !== b,
);
check("Postgres connection setting", /^postgres(ql)?:\/\//.test(db));
const site = env.VITE_SITE_URL || "https://aiautomationhub.vercel.app";
let valid = false;
try {
  const u = new URL(site);
  valid = u.protocol === "https:" && u.origin === site.replace(/\/$/, "");
} catch {}
check("HTTPS site origin", valid);
if (env.VERCEL_ENV === "production")
  check("Production indexing enabled", env.VITE_NO_INDEX !== "true");
for (const [name, fields] of Object.entries({
  Email: ["RESEND_API_KEY", "LEAD_EMAIL_FROM", "LEAD_EMAIL_TO"],
  Storage: ["FORGE_API_URL", "FORGE_API_KEY"],
})) {
  if (fields.some((f) => env[f]))
    check(
      name + " configuration",
      fields.every((f) => !!env[f]?.trim()),
    );
  else console.log("OPTIONAL", name, "off");
}
if (env.NOTIFY_WEBHOOK_URL)
  check("Webhook uses HTTPS", env.NOTIFY_WEBHOOK_URL.startsWith("https://"));
const analytics = env.VITE_ANALYTICS_SCRIPT_URL || env.VITE_ANALYTICS_ENDPOINT;
if (analytics || env.VITE_ANALYTICS_WEBSITE_ID)
  check(
    "Analytics configuration",
    !!analytics?.startsWith("https://") && !!env.VITE_ANALYTICS_WEBSITE_ID,
  );
else console.log("OPTIONAL Analytics off");
if (process.argv.includes("--database")) {
  try {
    const sql = neon(db, {
      fetchOptions: { signal: AbortSignal.timeout(10000) },
    });
    await sql`SELECT id,"fullName",email,phone,company,requirements,status,source,"createdAt" FROM contact_submissions LIMIT 0`;
    check("Lead table and columns readable", true);
  } catch {
    check("Lead table and columns readable", false);
  }
} else
  console.log(
    "Database connectivity skipped. Use pnpm preflight --database for a read-only check.",
  );
console.log(
  "Configuration check only. Staging tests are required before release.",
);
process.exitCode = failures ? 1 : 0;
