import pg from "pg";
import { DEMO_ACCOUNTS } from "./demo-account.ts";

/**
 * Automatické založení demo účtů v Neon Auth (Managed Better Auth) – bez ruční registrace.
 *
 * Cesta: oficiální endpoint `POST <NEON_AUTH_BASE_URL>/sign-up/email` (stejný, přes který
 * se registruje admin), volaný ze serveru s hlavičkou Origin z trusted domains
 * (produkční adresa z `VERCEL_PROJECT_PRODUCTION_URL`, záložně localhost, který Neon Auth
 * povoluje ve výchozím stavu). Neon Auth tak sám spočítá hash hesla ve svém formátu
 * a projde i blokující webhook `user.before_create` (demo e-maily jsou v lib/allowed-emails.ts
 * povolené natvrdo). Existující účet (`USER_ALREADY_EXISTS`) = hotovo, volání je idempotentní.
 *
 * Kdyby byla v Neon Auth zapnutá „Verify email at signup“, označí se demo e-maily jako ověřené
 * přímo v `neon_auth.user` a srovná se zobrazované jméno (best effort přes DATABASE_URL).
 *
 * Volá se při buildu (scripts/demo-accounts.mjs) a pojistkou při prvním přihlášení demo účtu
 * (app/api/auth/[...path]/route.ts).
 */

export type SignUpResult = "created" | "exists" | "failed";

type Env = Record<string, string | undefined>;
type Log = (message: string) => void;
/** Co potřebuje sign-up: technický e-mail a zobrazované jméno. */
export type DemoIdentity = { email: string; name: string };

/** Origin hlavičky pro sign-up: adresa požadavku, produkční adresa, localhost – bez duplicit. */
export function demoOrigins(env: Env, requestOrigin?: string): string[] {
  const origins = [
    requestOrigin,
    env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`,
    env.VERCEL_URL && `https://${env.VERCEL_URL}`,
    "http://localhost:3000",
  ];
  return [...new Set(origins.filter((o): o is string => Boolean(o)).map((o) => o.replace(/\/+$/, "")))];
}

function alreadyExists(status: number, body: string) {
  return status === 422 || /USER_ALREADY_EXISTS/i.test(body);
}

/** Založí jeden demo účet přes sign-up endpoint; zkouší origins postupně, dokud jeden neprojde. */
export async function signUpDemoAccount(
  baseUrl: string,
  account: DemoIdentity,
  password: string,
  origins: string[],
  fetchImpl: typeof fetch = fetch,
  log: Log = () => {},
): Promise<SignUpResult> {
  const url = `${baseUrl.replace(/\/+$/, "")}/sign-up/email`;
  for (const origin of origins) {
    try {
      const res = await fetchImpl(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: origin },
        body: JSON.stringify({ email: account.email, password, name: account.name }),
      });
      const body = await res.text();
      if (res.ok) return "created";
      if (alreadyExists(res.status, body)) return "exists";
      log(`demo účet ${account.email}: sign-up s Origin ${origin} → HTTP ${res.status} ${body.slice(0, 200)}`);
    } catch (error) {
      log(`demo účet ${account.email}: sign-up s Origin ${origin} selhal: ${String(error)}`);
    }
  }
  return "failed";
}

/**
 * Označí demo e-maily v neon_auth.user jako ověřené (kdyby Neon Auth ověření vyžadoval) a srovná
 * zobrazované jméno s lib/demo-account.ts (dříve založený účet mohl mít jiné). Chyby jen zaloguje.
 */
export async function markDemoEmailsVerified(databaseUrl: string | undefined, accounts: readonly DemoIdentity[], log: Log = () => {}) {
  if (!databaseUrl || accounts.length === 0) return;
  const client = new pg.Client({ connectionString: databaseUrl });
  try {
    await client.connect();
    await client.query(
      `UPDATE neon_auth."user" SET "emailVerified" = true WHERE lower(email) = ANY($1::text[]) AND "emailVerified" IS NOT TRUE`,
      [accounts.map((a) => a.email.toLowerCase())],
    );
    for (const account of accounts) {
      await client.query(`UPDATE neon_auth."user" SET name = $2 WHERE lower(email) = $1 AND name IS DISTINCT FROM $2`, [
        account.email.toLowerCase(),
        account.name,
      ]);
    }
  } catch (error) {
    log(`demo účty: označení e-mailů jako ověřených se nepovedlo: ${String(error)}`);
  } finally {
    await client.end().catch(() => {});
  }
}

/** Idempotentně založí demo účty; vrací výsledek pro každý e-mail. Nikdy nevyhazuje. */
export async function ensureDemoAccounts(options: {
  baseUrl: string | undefined;
  password: string | undefined;
  databaseUrl: string | undefined;
  origins: string[];
  accounts?: readonly DemoIdentity[];
  fetchImpl?: typeof fetch;
  log?: Log;
}): Promise<Record<string, SignUpResult>> {
  const { baseUrl, password, databaseUrl, origins, accounts = DEMO_ACCOUNTS, fetchImpl = fetch, log = () => {} } = options;
  const results: Record<string, SignUpResult> = {};
  if (!baseUrl || !password) {
    log("demo účty: chybí NEON_AUTH_BASE_URL nebo DEMO_PASSWORD – přeskočeno");
    return results;
  }
  for (const account of accounts) {
    results[account.email] = await signUpDemoAccount(baseUrl, account, password, origins, fetchImpl, log);
  }
  await markDemoEmailsVerified(databaseUrl, accounts, log);
  return results;
}
