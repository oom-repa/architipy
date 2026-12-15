"use client";

import Link from "next/link";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { DEMO_ACCOUNTS, DEMO_INPUT_PASSWORD } from "@/lib/demo-account";

// Přihlášení pro admina a demo účty (např. architektka.marie / demo); demo účty se zakládají samy.
export default function SignInPage() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  // onSubmit místo `action`: React po akci formulář vyprázdní a po špatném hesle by zmizel i e-mail.
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await signIn(String(form.get("email")), String(form.get("password")));
  }

  async function signIn(email: string, password: string) {
    setPending(true);
    setError("");
    try {
      // @neon/auth při špatném hesle výjimku vyhazuje, jindy ji vrací v `error`.
      // Demo jméno / heslo (např. „architektka.marie“ / „demo“) přeloží na demo účet server (lib/demo-account.ts).
      const { error } = await authClient.signIn.email({ email, password });
      if (error) throw error;
      window.location.replace("/admin");
    } catch {
      setError("Špatné přihlašovací údaje");
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm px-5 py-20">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <p className="eyebrow">Administrace</p>
        <h1 className="font-serif text-3xl tracking-tight">Přihlášení</h1>
        <div>
          <label htmlFor="email" className="label">
            E-mail nebo jméno
          </label>
          <input
            id="email"
            name="email"
            type="text"
            inputMode="email"
            autoCapitalize="none"
            required
            autoComplete="username"
            className="input"
          />
        </div>
        <div>
          <label htmlFor="password" className="label">
            Heslo
          </label>
          <input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
        </div>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button disabled={pending} className="btn-primary">
          {pending ? "Přihlašuji…" : "Přihlásit"}
        </button>
      </form>

      <section className="mt-10 border-t border-line pt-6">
        <h2 className="font-semibold">Vyzkoušet demo</h2>
        <p className="mt-1 text-sm text-muted">
          Každá role má vlastní demo účet s ukázkovými daty. Heslo je u všech <strong>{DEMO_INPUT_PASSWORD}</strong>.{" "}
          <Link href="/o-demu" className="underline hover:text-accent">
            Co demo umí a jak ho předvést
          </Link>
        </p>
        <ul className="mt-4 space-y-3">
          {DEMO_ACCOUNTS.map((account) => (
            <li key={account.login} className="card p-4">
              <button type="button" disabled={pending} onClick={() => signIn(account.login, DEMO_INPUT_PASSWORD)} className="btn w-full">
                Vyzkoušet jako {account.label.toLowerCase()}
              </button>
              <p className="mt-2 text-sm text-muted">
                <strong>
                  {account.label} – {account.login}
                </strong>
                , heslo {DEMO_INPUT_PASSWORD}. {account.description}
              </p>
            </li>
          ))}
          <li className="card p-4">
            <a href="/objednat" className="btn w-full text-center">
              Vyzkoušet jako klient
            </a>
            <p className="mt-2 text-sm text-muted">Bez přihlášení – objednávkový formulář, jak ho vidí zákazník.</p>
          </li>
        </ul>
      </section>
    </div>
  );
}
