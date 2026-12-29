"use client";

import Link from "next/link";
import { useActionState, useTransition } from "react";
import { PRODUCTS, PRODUCT_IDS, SPACE_TYPES, formatPrice, type ProductId } from "@/lib/products";
import { submitLead } from "./actions";

const MAX_PHOTOS = 3;

export function IntakeForm({ defaultProduct }: { defaultProduct: ProductId }) {
  const [error, formAction] = useActionState(submitLead, null);
  const [pending, startTransition] = useTransition();

  // Fotky z mobilu bývají velké: před odesláním je zmenšíme v prohlížeči.
  function submit(form: FormData) {
    startTransition(async () => {
      const photos = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
      form.delete("photos");
      for (const photo of photos.slice(0, MAX_PHOTOS)) {
        const small = await shrinkImage(photo);
        if (small) form.append("photos", small);
      }
      formAction(form);
    });
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault(); // bez automatického vymazání formuláře při chybě
        submit(new FormData(event.currentTarget));
      }}
      className="mt-10 space-y-8"
    >
      <fieldset>
        <legend className="label">Co potřebujete?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {PRODUCT_IDS.map((id) => (
            <label
              key={id}
              className="card flex cursor-pointer gap-3 p-4 transition has-checked:bg-band has-checked:ring-1 has-checked:ring-ink"
            >
              <input type="radio" name="product" value={id} defaultChecked={id === defaultProduct} className="mt-1 size-4 shrink-0 accent-ink" />
              <span>
                <span className="block font-semibold">{PRODUCTS[id].name}</span>
                <span className="block text-sm text-muted">{formatPrice(PRODUCTS[id].price)}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Jméno a příjmení" name="name" autoComplete="name" className="sm:col-span-2" />
        <Field label="E-mail" name="email" type="email" autoComplete="email" />
        <Field label="Telefon" name="phone" type="tel" autoComplete="tel" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="spaceType" className="label">
            Typ prostoru
          </label>
          <select id="spaceType" name="spaceType" required defaultValue="" className="input">
            <option value="" disabled>
              Vyberte…
            </option>
            {SPACE_TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </div>
        <Field label="Kde by se schůzka konala" name="locationArea" placeholder="např. Praha 5" />
      </div>

      <div>
        <label htmlFor="problemDescription" className="label">
          S čím potřebujete pomoct
        </label>
        <textarea
          id="problemDescription"
          name="problemDescription"
          required
          rows={5}
          placeholder="Popište prostor a co byste chtěli změnit. Stačí pár vět."
          className="input"
        />
      </div>

      <Field label="Kdy se vám schůzka hodí" name="preferredTimes" placeholder="např. všední dny po 17. hodině" />

      <div>
        <label htmlFor="photos" className="label">
          Fotky prostoru <span className="font-normal text-muted">(nepovinné, nejvýš 3)</span>
        </label>
        <input
          id="photos"
          name="photos"
          type="file"
          accept="image/*"
          multiple
          className="block w-full text-sm text-muted file:mr-4 file:min-h-11 file:cursor-pointer file:border file:border-solid file:border-ink file:bg-white file:px-4 file:text-sm file:font-semibold file:text-ink"
        />
      </div>

      <label className="flex gap-3 text-sm">
        <input type="checkbox" name="consent" value="ano" required className="mt-0.5 size-5 shrink-0 accent-ink" />
        <span>
          Souhlasím se zpracováním kontaktních údajů, popisu a fotek prostoru, aby se mi architektka mohla ozvat a domluvit schůzku.{" "}
          <Link href="/zpracovani-udaju" target="_blank" className="underline hover:text-accent">
            Jak s údaji zacházíme
          </Link>
        </span>
      </label>

      {error && <p className="border border-accent px-4 py-3 text-sm font-medium text-accent">{error}</p>}

      <div className="space-y-3">
        <button disabled={pending} className="btn-primary w-full sm:w-auto">
          {pending ? "Odesílám…" : "Odeslat poptávku"}
        </button>
        <p className="text-sm text-muted">Odesláním nic neplatíte. Platí se až po schůzce, přímo architektce.</p>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  className,
  ...props
}: { label: string; name: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <label htmlFor={name} className="label">
        {label}
      </label>
      <input id={name} name={name} required className="input" {...props} />
    </div>
  );
}

/** Zmenší fotku na nejvýš 1600 px (JPEG). Když to nejde, vrátí malý originál, nebo nic. */
async function shrinkImage(file: File): Promise<File | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    return blob ? new File([blob], "foto.jpg", { type: "image/jpeg" }) : null;
  } catch {
    return file.size < 1_000_000 ? file : null;
  }
}
