import assert from "node:assert/strict";
import { test } from "node:test";
import { DEMO_ACCOUNTS, DEMO_EMAIL, isDemoEmail, resolveDemoLogin } from "../lib/demo-account.ts";

test("demo / demo se přeloží na demo účet", () => {
  assert.deepEqual(resolveDemoLogin("demo", "demo", "smyslene-heslo"), { email: DEMO_EMAIL, password: "smyslene-heslo" });
  assert.deepEqual(resolveDemoLogin(" Demo ", "demo", "smyslene-heslo"), { email: DEMO_EMAIL, password: "smyslene-heslo" });
});

test("ostatní přihlášení i chybějící heslo demo účtu projdou beze změny", () => {
  assert.deepEqual(resolveDemoLogin("jan@firma.cz", "heslo123", "x"), { email: "jan@firma.cz", password: "heslo123" });
  assert.deepEqual(resolveDemoLogin("demo", "spatne", "x"), { email: "demo", password: "spatne" });
  assert.deepEqual(resolveDemoLogin("demo", "demo", undefined), { email: "demo", password: "demo" });
  assert.deepEqual(resolveDemoLogin("demo", "demo", ""), { email: "demo", password: "demo" });
});

test("každý demo účet má vlastní jméno a e-mail a pozná se podle e-mailu", () => {
  assert.equal(new Set(DEMO_ACCOUNTS.map((a) => a.login)).size, DEMO_ACCOUNTS.length);
  for (const account of DEMO_ACCOUNTS) {
    assert.deepEqual(resolveDemoLogin(account.login, account.login, "x"), { email: account.email, password: "x" });
    assert.equal(isDemoEmail(account.email.toUpperCase()), true);
  }
  assert.equal(isDemoEmail("jan@firma.cz"), false);
  assert.equal(isDemoEmail(undefined), false);
});
