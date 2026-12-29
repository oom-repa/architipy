"use client";

import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  async function signOut() {
    await authClient.signOut();
    window.location.replace("/"); // plné načtení zahodí stav přihlášeného uživatele
  }
  return (
    <button onClick={signOut} className="inline-flex min-h-11 items-center text-ink underline hover:text-accent">
      Odhlásit se
    </button>
  );
}
