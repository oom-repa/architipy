"use client";

import { useFormStatus } from "react-dom";
import { regenerateDemoData } from "@/app/admin/actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="btn min-h-[52px] px-6">
      {pending ? "Přegenerovávám…" : "Přegenerovat demo data"}
    </button>
  );
}

/** Tlačítko s potvrzením: smaže všechny poptávky a nahraje výchozí demo sadu. */
export function RegenerateDemoButton() {
  return (
    <form
      action={regenerateDemoData}
      onSubmit={(event) => {
        if (!window.confirm("Smazat všechny poptávky a nahrát znovu výchozí demo data? Zpětná vazba zůstane.")) {
          event.preventDefault();
        }
      }}
    >
      <SubmitButton />
    </form>
  );
}
