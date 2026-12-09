import assert from "node:assert/strict";
import { test } from "node:test";
import { DEMO_ACCOUNTS, displayName, findDemoAccount, isDemoEmail, resolveDemoLogin } from "../lib/demo-account.ts";

const OPERATOR = DEMO_ACCOUNTS[DEMO_ACCOUNTS.length - 1];

test("personalizované jméno (role.krestni) se přeloží na technický e-mail a heslo z DEMO_PASSWORD", () => {
  for (const account of DEMO_ACCOUNTS) {
    assert.match(account.login, /^[a-z]+(\.[a-z]+)?$/);
    assert.deepEqual(resolveDemoLogin(account.login, "demo", "smyslene-heslo"), {
      email: account.email,
      password: "smyslene-heslo",
      account,
    });
  }
  assert.equal(findDemoAccount("architektka.marie"), OPERATOR);
  assert.equal(resolveDemoLogin(" Architektka.Marie ", "demo", "x").email, OPERATOR.email);
});

test("skryté aliasy provozovatel, demo a demo1 vedou na provozovatele", () => {
  for (const alias of ["provozovatel", "demo", "demo1", " DEMO1 "]) {
    assert.equal(findDemoAccount(alias), OPERATOR);
    assert.deepEqual(resolveDemoLogin(alias, "demo", "x"), { email: OPERATOR.email, password: "x", account: OPERATOR });
  }
});

test("v appce se u demo účtu ukazuje personalizované jméno, ne technický e-mail", () => {
  assert.equal(displayName({ email: OPERATOR.email, name: "Demo architektka" }), "Ing. arch. Marie Návrhová");
  assert.equal(displayName({ email: "jan@firma.cz", name: "Jan" }), "Jan");
  assert.equal(displayName({ email: "jan@firma.cz", name: "" }), "jan@firma.cz");
});

test("ostatní přihlášení, špatné heslo i chybějící DEMO_PASSWORD projdou beze změny", () => {
  assert.deepEqual(resolveDemoLogin("jan@firma.cz", "heslo123", "x"), { email: "jan@firma.cz", password: "heslo123" });
  assert.deepEqual(resolveDemoLogin("architektka.marie", "spatne", "x"), { email: "architektka.marie", password: "spatne" });
  assert.deepEqual(resolveDemoLogin("demo1", "demo1", "x"), { email: "demo1", password: "demo1" });
  assert.deepEqual(resolveDemoLogin("architektka", "demo", "x"), { email: "architektka", password: "demo" });
  assert.deepEqual(resolveDemoLogin("demo9", "demo", "x"), { email: "demo9", password: "demo" });
  assert.deepEqual(resolveDemoLogin("demo", "demo", undefined), { email: "demo", password: "demo" });
  assert.deepEqual(resolveDemoLogin("demo", "demo", ""), { email: "demo", password: "demo" });
});

test("každý demo účet má vlastní jméno a e-mail a pozná se podle e-mailu", () => {
  const logins = DEMO_ACCOUNTS.flatMap((a) => [a.login, ...a.aliases]);
  assert.equal(new Set(logins).size, logins.length);
  assert.equal(new Set(DEMO_ACCOUNTS.map((a) => a.email)).size, DEMO_ACCOUNTS.length);
  for (const account of DEMO_ACCOUNTS) assert.equal(isDemoEmail(account.email.toUpperCase()), true);
  assert.equal(isDemoEmail("jan@firma.cz"), false);
  assert.equal(isDemoEmail(undefined), false);
});
