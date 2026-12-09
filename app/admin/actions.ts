"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { saveFeedback } from "@/lib/feedback";
import { PREP_WISH_QUESTION } from "@/lib/feedback-format";
import { STATUS_IDS, type Status } from "@/lib/products";
import { leads } from "@/lib/schema";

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
