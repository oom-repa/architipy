// Nahraje výchozí demo data (lib/demo-data.ts – fiktivní poptávky pro demo účet), idempotentně:
// chybějící doplní (ON CONFLICT DO NOTHING), změněné nepřepisuje. Úplný návrat do výchozího stavu
// dělá tlačítko „Přegenerovat demo data“ v administraci.
// Na Vercelu běží samo při produkčním buildu po migracích (npm run vercel-build); preview deploye databázi nemění.
import pg from "pg";

if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
  console.log(`seed: přeskočeno (VERCEL_ENV=${process.env.VERCEL_ENV})`);
  process.exit(0);
}

const { demoLeadsInsert } = await import("../lib/demo-data.ts");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const { text, values } = demoLeadsInsert(new Date(), "skip");
await client.query(text, values);
const { resetDemoAcquisition } = await import("../lib/acquisition-demo.ts");
await resetDemoAcquisition((sql, params) => client.query(sql, params), { onlyEmpty: true });
await client.end();
console.log("seed: hotovo");
