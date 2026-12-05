"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { CHANNEL_COOKIE, PRODUCT_IDS, type ProductId } from "@/lib/products";
import { leads } from "@/lib/schema";
import { uploadPhoto } from "@/lib/storage";

const REQUIRED = ["name", "email", "phone", "spaceType", "problemDescription", "locationArea", "preferredTimes"] as const;
const MAX_PHOTOS = 3;

/** Veřejný formulář: uloží poptávku včetně kanálu z cookie a přesměruje na potvrzení. */
export async function submitLead(_prev: string | null, form: FormData): Promise<string | null> {
  const value = (key: string) => String(form.get(key) ?? "").trim();

  const product = value("product") as ProductId;
  if (!PRODUCT_IDS.includes(product)) return "Vyberte prosím službu.";
  if (REQUIRED.some((key) => !value(key))) return "Vyplňte prosím všechna povinná pole.";
  if (!value("email").includes("@")) return "Zkontrolujte prosím e-mail.";

  // Fotky jsou volitelné: když nahrání selže, poptávka se uloží i tak.
  const photos = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  const photoKeys: string[] = [];
  for (const photo of photos.slice(0, MAX_PHOTOS)) {
    try {
      photoKeys.push(await uploadPhoto(photo));
    } catch (error) {
      console.error("Nahrání fotky selhalo", error);
    }
  }

  const channel = (await cookies()).get(CHANNEL_COOKIE)?.value || "direct";

  await db()
    .insert(leads)
    .values({
      product,
      channel,
      name: value("name"),
      email: value("email"),
      phone: value("phone"),
      spaceType: value("spaceType"),
      problemDescription: value("problemDescription"),
      locationArea: value("locationArea"),
      preferredTimes: value("preferredTimes"),
      photoUrls: photoKeys,
    });

  redirect("/hotovo");
}
