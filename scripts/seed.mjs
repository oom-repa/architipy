// Nahraje seed.sql (fiktivní ukázková data pro demo účty), idempotentně (ON CONFLICT DO NOTHING).
// Na Vercelu běží samo při produkčním buildu po migracích (npm run vercel-build); preview deploye databázi nemění.
import { readFile } from "node:fs/promises";
import pg from "pg";

if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
  console.log(`seed: přeskočeno (VERCEL_ENV=${process.env.VERCEL_ENV})`);
  process.exit(0);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query(await readFile(new URL("../seed.sql", import.meta.url), "utf8"));
await client.end();
console.log("seed: hotovo");
