// Založí demo účty v Neon Auth (lib/demo-bootstrap.ts), idempotentně. Na Vercelu běží
// při produkčním buildu po migracích a seedu. Build nikdy neshodí – chybějící účet
// se dozaloží při prvním přihlášení demo účtu.
if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
  console.log(`demo účty: přeskočeno (VERCEL_ENV=${process.env.VERCEL_ENV})`);
  process.exit(0);
}

try {
  const { demoOrigins, ensureDemoAccounts } = await import("../lib/demo-bootstrap.ts");
  const results = await ensureDemoAccounts({
    baseUrl: process.env.NEON_AUTH_BASE_URL,
    password: process.env.DEMO_PASSWORD,
    databaseUrl: process.env.DATABASE_URL,
    origins: demoOrigins(process.env),
    log: (message) => console.warn(message),
  });
  for (const [email, result] of Object.entries(results)) console.log(`demo účty: ${email} → ${result}`);
} catch (error) {
  console.warn(`demo účty: přeskočeno kvůli chybě (dozaloží se při přihlášení): ${String(error)}`);
}
