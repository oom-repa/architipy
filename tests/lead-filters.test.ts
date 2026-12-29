import assert from "node:assert/strict";
import { test } from "node:test";
import { inGroup, leadsUrl, newLeadsText, parseStatusGroup, shortDate, STATUS_GROUP_IDS } from "../lib/lead-filters.ts";
import { STATUS_IDS } from "../lib/products.ts";
import { nbsp } from "../lib/typography.ts";

test("skupiny stavů: každý stav patří právě do jedné", () => {
  for (const status of STATUS_IDS) {
    assert.equal(STATUS_GROUP_IDS.filter((g) => inGroup(status, g)).length, 1, status);
    assert.ok(inGroup(status, undefined));
  }
  assert.equal(parseStatusGroup("rozjednane"), "rozjednane");
  assert.equal(parseStatusGroup("nesmysl"), undefined);
  assert.equal(parseStatusGroup(undefined), undefined);
});

test("adresa seznamu: vynechá prázdné a zakóduje kanál", () => {
  assert.equal(leadsUrl({}), "/admin");
  assert.equal(leadsUrl({ stav: undefined, kanal: "a&b", id: "1" }), "/admin?kanal=a%26b&id=1");
});

test("počet nových se skloňuje", () => {
  assert.equal(newLeadsText(0), "Žádná nová nečeká na odpověď");
  assert.equal(newLeadsText(1), "1 nová čeká na odpověď");
  assert.equal(newLeadsText(2), "2 nové čekají na odpověď");
  assert.equal(newLeadsText(5), "5 nových čeká na odpověď");
});

test("den přijetí se počítá v pražském čase", () => {
  const now = new Date("2026-12-29T12:00:00Z");
  const plain = (d: string) => shortDate(new Date(d), now).replace(/\s/g, " ");
  assert.equal(plain("2026-12-28T23:30:00Z"), "dnes");
  assert.equal(plain("2026-12-28T22:30:00Z"), "28. 12.");
  assert.equal(plain("2025-12-28T12:00:00Z"), "28. 12. 2025");
});

test("nezlomitelné mezery po jednopísmenných slovech", () => {
  assert.equal(nbsp("osobně a za pár"), "osobně a\u00a0za pár");
  assert.equal(nbsp("V bytě a v domě"), "V\u00a0bytě a\u00a0v\u00a0domě");
  assert.equal(nbsp("nábytku do bytu"), "nábytku do bytu");
});
