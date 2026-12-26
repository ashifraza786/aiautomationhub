import "dotenv/config";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { founderPassword } from "../drizzle/schema.js";
import { getDb } from "./db.js";
import { encode } from "./founderPassword.ts";

async function setup() {
  if (!process.stdin.isTTY || !process.env.DATABASE_URL) throw new Error();
  const rl = createInterface({
    input: process.stdin,
    terminal: true,
    output: new Writable({
      write(_chunk, _encoding, done) {
        done();
      },
    }),
  });
  try {
    process.stdout.write("New founder password (hidden, 15–128 characters) ");
    const password = await rl.question("");
    process.stdout.write("\nConfirm password (hidden) ");
    if (password !== (await rl.question(""))) throw new Error();
    const verifier = await encode(password);
    const db = await getDb();
    if (!db) throw new Error();
    const rows = await db
      .insert(founderPassword)
      .values({ id: 1, verifier })
      .onConflictDoNothing()
      .returning({ id: founderPassword.id });
    console.log(
      rows.length ? "\nPassword created." : "\nAlready configured. No change.",
    );
  } finally {
    rl.close();
  }
}
setup().catch(() => {
  console.error(
    "\nSetup failed. Check terminal, password length, confirmation, database and migration.",
  );
  process.exitCode = 1;
});
