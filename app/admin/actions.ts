"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { STATUS_IDS, type Status } from "@/lib/products";
import { leads } from "@/lib/schema";

/** Úprava leadu adminem: stav, poznámka, spokojenost, koupil mininávrh. */
export async function updateLead(form: FormData) {
  await requireUser(); // zápis jen pro přihlášeného admina

  const status = String(form.get("status")) as Status;
  if (!STATUS_IDS.includes(status)) throw new Error("Neznámý stav");

  const satisfaction = Number(form.get("satisfaction")) || null;
  const bought = String(form.get("boughtMininavrh"));

  await db()
    .update(leads)
    .set({
      status,
      notes: String(form.get("notes") ?? "").trim() || null,
      satisfaction: satisfaction && Math.min(10, Math.max(1, Math.round(satisfaction))),
      boughtMininavrh: bought === "ano" ? true : bought === "ne" ? false : null,
    })
    .where(eq(leads.id, String(form.get("id"))));

  revalidatePath("/admin");
}
