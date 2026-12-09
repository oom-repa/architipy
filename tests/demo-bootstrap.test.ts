import assert from "node:assert/strict";
import { test } from "node:test";
import { demoOrigins, ensureDemoAccounts, signUpDemoAccount } from "../lib/demo-bootstrap.ts";

const ACCOUNT = { email: "demo@example.invalid", name: "Demo" };

type Call = { url: string; origin: string; body: Record<string, string> };

function fakeFetch(responder: (call: Call) => { status: number; body?: string }) {
  const calls: Call[] = [];
  const impl = (async (url: string | URL | Request, init?: RequestInit) => {
    const headers = new Headers(init?.headers);
    const call = { url: String(url), origin: headers.get("origin") ?? "", body: JSON.parse(String(init?.body)) };
    calls.push(call);
    const { status, body = "{}" } = responder(call);
    return new Response(body, { status });
  }) as typeof fetch;
  return { impl, calls };
}

test("demoOrigins: adresa požadavku, produkce, localhost, bez duplicit", () => {
  assert.deepEqual(demoOrigins({ VERCEL_PROJECT_PRODUCTION_URL: "app.example.com" }, "https://app.example.com/"), [
    "https://app.example.com",
    "http://localhost:3000",
  ]);
  assert.deepEqual(demoOrigins({}), ["http://localhost:3000"]);
});

test("sign-up posílá e-mail, heslo, jméno a Origin na <base>/sign-up/email", async () => {
  const { impl, calls } = fakeFetch(() => ({ status: 200 }));
  const result = await signUpDemoAccount("https://auth.example/neondb/auth/", ACCOUNT, "tajne-heslo", ["https://a"], impl);
  assert.equal(result, "created");
  assert.deepEqual(calls, [
    { url: "https://auth.example/neondb/auth/sign-up/email", origin: "https://a", body: { ...ACCOUNT, password: "tajne-heslo" } },
  ]);
});

test("existující účet je v pořádku (idempotence)", async () => {
  const { impl } = fakeFetch(() => ({ status: 422, body: '{"code":"USER_ALREADY_EXISTS"}' }));
  assert.equal(await signUpDemoAccount("https://auth", ACCOUNT, "x", ["https://a"], impl), "exists");
});

test("nedůvěryhodný Origin → zkusí další", async () => {
  const { impl, calls } = fakeFetch(({ origin }) => (origin === "http://localhost:3000" ? { status: 200 } : { status: 403 }));
  assert.equal(await signUpDemoAccount("https://auth", ACCOUNT, "x", ["https://a", "http://localhost:3000"], impl), "created");
  assert.equal(calls.length, 2);
});

test("všechny pokusy selžou → failed, nevyhazuje", async () => {
  const impl = (async () => {
    throw new Error("síť");
  }) as typeof fetch;
  assert.equal(await signUpDemoAccount("https://auth", ACCOUNT, "x", ["https://a"], impl), "failed");
});

test("ensureDemoAccounts bez base URL nebo hesla nic nevolá", async () => {
  const { impl, calls } = fakeFetch(() => ({ status: 200 }));
  const results = await ensureDemoAccounts({ baseUrl: undefined, password: "x", databaseUrl: undefined, origins: ["https://a"], fetchImpl: impl });
  assert.deepEqual(results, {});
  assert.equal(calls.length, 0);
});

test("ensureDemoAccounts založí všechny zadané účty", async () => {
  const { impl } = fakeFetch(({ body }) => (body.email === "b@example.invalid" ? { status: 422 } : { status: 200 }));
  const results = await ensureDemoAccounts({
    baseUrl: "https://auth",
    password: "x",
    databaseUrl: undefined,
    origins: ["https://a"],
    accounts: [ACCOUNT, { email: "b@example.invalid", name: "B" }],
    fetchImpl: impl,
  });
  assert.deepEqual(results, { "demo@example.invalid": "created", "b@example.invalid": "exists" });
});
