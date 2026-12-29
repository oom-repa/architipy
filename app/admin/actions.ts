"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import pg from "pg";
import { parseAmount } from "@/lib/acquisition";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { demoOrigins, ensureDemoAccounts } from "@/lib/demo-bootstrap";
import { resetDemoAcquisition } from "@/lib/acquisition-demo";
import { resetDemoData } from "@/lib/demo-reset";
import { saveFeedback } from "@/lib/feedback";
import { PREP_WISH_QUESTION } from "@/lib/feedback-format";
import { STATUS_IDS, type Status } from "@/lib/products";
import { acquisitionSettings, channelCosts, leads } from "@/lib/schema";
import { deletePhotos } from "@/lib/storage";

/** Úprava leadu adminem: stav, poznámka, spokojenost, koupil mininávrh, poznatek po schůzce. */
export async function updateLead(form: FormData) {
  await requireAdmin();

  const status = String(form.get("status")) as Status;
  if (!STATUS_IDS.includes(status)) throw new Error("Neznámý stav");

  const satisfaction = Number(form.get("satisfaction")) || null;
  const bought = String(form.get("boughtMininavrh"));
  const id = String(form.get("id"));
  const prepWish = form.has("prepWish") ? String(form.get("prepWish") ?? "").trim() || null : undefined;
  const [before] = await db().select({ prepWish: leads.prepWish }).from(leads).where(eq(leads.id, id));

  await db()
    .update(leads)
    .set({
      status,
      notes: String(form.get("notes") ?? "").trim() || null,
      satisfaction: satisfaction && Math.min(10, Math.max(1, Math.round(satisfaction))),
      boughtMininavrh: bought === "ano" ? true : bought === "ne" ? false : null,
      prepWish,
    })
    .where(eq(leads.id, id));

  // Nový poznatek architektky jde i do zpětné vazby k prototypu.
  if (prepWish && prepWish !== before?.prepWish) {
    await saveFeedback({ kind: "dojem", question: PREP_WISH_QUESTION, message: prepWish, leadId: id, pageUrl: "/admin" });
  }

  revalidatePath("/admin");
}

/** Náklady na kanály a hranice CAC z administrace; prázdné pole = údaj se smaže. */
export async function saveAcquisition(form: FormData) {
  await requireAdmin();
  const cacLimit = parseAmount(form.get("cacLimit"));
  await db().transaction(async (tx) => {
    await tx.insert(acquisitionSettings).values({ cacLimit }).onConflictDoUpdate({ target: acquisitionSettings.id, set: { cacLimit } });
    for (const [key, value] of form.entries()) {
      if (!key.startsWith("cost:")) continue;
      const channel = key.slice(5, 69);
      const cost = parseAmount(value);
      if (cost) await tx.insert(channelCosts).values({ channel, cost }).onConflictDoUpdate({ target: channelCosts.channel, set: { cost } });
      else await tx.delete(channelCosts).where(eq(channelCosts.channel, channel));
    }
  });
  revalidatePath("/admin/kanaly");
}

/**
 * „Přegenerovat demo data“: smaže všechny poptávky a nahraje výchozí sadu (data relativně k dnešku),
 * pak idempotentně dozaloží demo účty všech rolí a uklidí fotky smazaných poptávek.
 */
export async function regenerateDemoData() {
  await requireAdmin();

  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  let result;
  try {
    result = await resetDemoData(client);
    await resetDemoAcquisition((sql, params) => client.query(sql, params));
  } finally {
    await client.end().catch(() => {});
  }

  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const proto = requestHeaders.get("x-forwarded-proto") ?? "https";
  await ensureDemoAccounts({
    baseUrl: process.env.NEON_AUTH_BASE_URL,
    password: process.env.DEMO_PASSWORD,
    databaseUrl: process.env.DATABASE_URL,
    origins: demoOrigins(process.env, requestHeaders.get("origin") ?? (host ? `${proto}://${host}` : undefined)),
    log: (message) => console.warn(message),
  });
  if (result.photoKeys.length > 0) await deletePhotos(result.photoKeys);

  revalidatePath("/admin", "layout");
  redirect(`/admin?obnoveno=${result.inserted}`);
}
