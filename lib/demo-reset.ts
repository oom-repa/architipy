import { DEMO_LEADS, demoLeadsInsert } from "./demo-data.ts";

/** Minimum z `pg.Client` / `pg.PoolClient`, co reset potřebuje (v testech se podstrčí atrapa). */
export type QueryClient = {
  query: (text: string, values?: unknown[]) => Promise<{ rows: Record<string, unknown>[]; rowCount?: number | null }>;
};

export type ResetResult = { deleted: number; inserted: number; photoKeys: string[] };

/**
 * „Přegenerovat demo data“: v jedné transakci smaže všechny poptávky (i ty z ukázek a testování)
 * a nahraje výchozí sadu z lib/demo-data.ts s daty relativně k `now`.
 * Zpětná vazba k prototypu zůstává (odkaz na smazanou poptávku se vynuluje – ON DELETE SET NULL).
 * Vrací klíče fotek smazaných poptávek, ať je volající může uklidit z úložiště.
 */
export async function resetDemoData(client: QueryClient, now: Date = new Date()): Promise<ResetResult> {
  await client.query("BEGIN");
  try {
    const photos = await client.query("SELECT photo_urls FROM leads WHERE cardinality(photo_urls) > 0");
    const photoKeys = photos.rows.flatMap((row) => (row.photo_urls as string[] | null) ?? []);
    const deleted = await client.query("DELETE FROM leads");
    const insert = demoLeadsInsert(now);
    await client.query(insert.text, insert.values);
    await client.query("COMMIT");
    return { deleted: deleted.rowCount ?? 0, inserted: DEMO_LEADS.length, photoKeys };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  }
}
