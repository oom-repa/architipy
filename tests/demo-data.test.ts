import assert from "node:assert/strict";
import { test } from "node:test";
import { DEMO_LEAD_COLUMNS, DEMO_LEADS, demoCreatedAt, demoLeadsInsert } from "../lib/demo-data.ts";
import { resetDemoData, type QueryClient } from "../lib/demo-reset.ts";
import { PRODUCT_IDS, STATUS_IDS } from "../lib/products.ts";

test("demo data: bez testovacích zbytků (test, E2E, náhodné řetězce)", () => {
  const suspicious = /test|e2e|zkušeb|pokusn|lorem|ipsum|asdf|qwert|xxx|[a-z0-9]{16,}|[0-9a-f]{8}-[0-9a-f]{4}/i;
  for (const lead of DEMO_LEADS) {
    for (const value of [lead.name, lead.email, lead.problemDescription, lead.notes ?? "", lead.locationArea, lead.channel]) {
      assert.doesNotMatch(value, suspicious, `${lead.id}: ${value}`);
    }
  }
});

test("demo data: platné produkty a stavy, unikátní id, všechny stavy zastoupené", () => {
  assert.equal(new Set(DEMO_LEADS.map((l) => l.id)).size, DEMO_LEADS.length);
  for (const lead of DEMO_LEADS) {
    assert.ok(PRODUCT_IDS.includes(lead.product));
    assert.ok(STATUS_IDS.includes(lead.status));
  }
  assert.deepEqual(new Set(DEMO_LEADS.map((l) => l.status)), new Set(STATUS_IDS));
});

test("demo data: data relativně k dnešku (nic v budoucnu, nic starší než 60 dní)", () => {
  const now = new Date("2030-01-15T12:00:00Z");
  for (const lead of DEMO_LEADS) {
    const created = demoCreatedAt(lead, now).getTime();
    assert.ok(created <= now.getTime());
    assert.ok(now.getTime() - created <= 60 * 24 * 3600 * 1000);
  }
  assert.ok(DEMO_LEADS.some((l) => l.agoHours < 24), "aspoň jedna čerstvá poptávka");
});

test("demo data: INSERT má parametr na každý sloupec, seed přeskakuje existující", () => {
  const { text, values } = demoLeadsInsert(new Date(), "skip");
  assert.equal(values.length, DEMO_LEADS.length * DEMO_LEAD_COLUMNS.length);
  assert.match(text, /ON CONFLICT \(id\) DO NOTHING$/);
  assert.doesNotMatch(demoLeadsInsert().text, /ON CONFLICT/);
});

function fakeClient(failOn?: RegExp) {
  const calls: string[] = [];
  const client: QueryClient = {
    async query(text) {
      calls.push(text);
      if (failOn?.test(text)) throw new Error("chyba");
      if (text.startsWith("SELECT photo_urls")) return { rows: [{ photo_urls: ["leads/a.jpg"] }, { photo_urls: ["leads/b.jpg"] }] };
      if (text === "DELETE FROM leads") return { rows: [], rowCount: 15 };
      return { rows: [] };
    },
  };
  return { client, calls };
}

test("přegenerování: v transakci smaže vše a nahraje výchozí sadu", async () => {
  const { client, calls } = fakeClient();
  const result = await resetDemoData(client);
  assert.deepEqual(result, { deleted: 15, inserted: DEMO_LEADS.length, photoKeys: ["leads/a.jpg", "leads/b.jpg"] });
  assert.equal(calls[0], "BEGIN");
  assert.equal(calls[2], "DELETE FROM leads");
  assert.match(calls[3], /^INSERT INTO leads/);
  assert.equal(calls.at(-1), "COMMIT");
});

test("přegenerování: při chybě ROLLBACK a chyba se propaguje", async () => {
  const { client, calls } = fakeClient(/^INSERT/);
  await assert.rejects(resetDemoData(client));
  assert.equal(calls.at(-1), "ROLLBACK");
  assert.ok(!calls.includes("COMMIT"));
});
