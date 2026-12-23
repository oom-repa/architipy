import type { Metadata } from "next";
import Link from "next/link";
import { RegenerateDemoButton } from "@/components/regenerate-demo-button";
import { currentUser, isAdmin } from "@/lib/auth";
import { DEMO_ACCOUNTS, DEMO_INPUT_PASSWORD } from "@/lib/demo-account";

export const metadata: Metadata = { title: "O tomto demu – Architipy" };

// Popis dema pro člověka, který ho nestavěl: co je funkční, co simulované a jak ho za pět minut předvést.
// Stejný text je v README v sekci „Demo“ – při změně upravit obojí.

const WORKS = [
  "Úvodní stránka s nabídkou obou služeb a zachycením kanálu z adresy (?ref=, utm_source, utm_campaign) – kanál se uloží k poptávce, bez parametru „direct“.",
  "Objednávkový formulář: výběr služby, kontakt, popis problému, oblast, termíny a až 3 fotky. Poptávka se opravdu uloží do databáze.",
  "Administrace architektky: souhrn (poptávky, konverze, spokojenost, mininávrhy), rozpad podle kanálů s návštěvami, náklady a cenou získání zákazníka, filtr podle stavu a kanálu.",
  "Úprava poptávky: stav, interní poznámka, spokojenost 1–10, „koupil mininávrh“ a poznatek po schůzce.",
  "Zpětná vazba tlačítkem vpravo dole na každé stránce – ukládá se a je vidět dole v administraci.",
  "Přegenerování demo dat jedním tlačítkem dole v administraci – vrátí demo do výchozího stavu s daty k dnešku.",
];

const SIMULATED = [
  "Všechny poptávky, jména, e-maily a telefony v demu jsou vymyšlené.",
  "Platba neprobíhá – v reálném provozu se platí mimo aplikaci. „Tržby“ v administraci se jen dopočítávají z ceníku u proběhlých schůzek.",
  "Žádné e-maily ani SMS se neposílají – architektka se klientovi ozve sama, mimo aplikaci.",
  "Klient nemá účet – objednává bez přihlášení. Přihlašuje se jen architektka.",
  "V pilotu je jedna architektka, poptávky se nepřiřazují mezi více architektů.",
  "Záměrně chybí: chat s klientem, nahrávání výstupů, hodnocení architektů, vyhledávání.",
];

export default async function AboutDemoPage() {
  const user = await currentUser().catch(() => null);
  const architect = DEMO_ACCOUNTS[0];
  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <p className="eyebrow">Demo</p>
      <h1 className="mt-3 font-serif text-4xl tracking-tight">O tomto demu</h1>

      <section className="mt-8">
        <h2 className="font-serif text-2xl tracking-tight">K čemu aplikace slouží</h2>
        <p className="mt-3 text-muted">
          Architipy je web, kde si lidé domluví krátkou osobní konzultaci s architektkou – nad rozmístěním nábytku,
          dispozicí nebo drobnou rekonstrukcí. Architektka v administraci vidí poptávky a hlavně to, ze kterého kanálu
          přišly, takže pilot ukáže, odkud se dají klienti získat. Platba i domluva termínu probíhají mimo aplikaci.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="font-serif text-2xl tracking-tight">Role</h2>
        <ul className="mt-3 space-y-3">
          <li className="card p-4">
            <p className="font-semibold">Klient (zákazník)</p>
            <p className="mt-1 text-sm text-muted">
              Bez přihlášení. Vidí úvodní stránku s nabídkou, vyplní objednávku a dostane potvrzení.
            </p>
          </li>
          <li className="card p-4">
            <p className="font-semibold">
              {architect.label} – přihlášení <code>{architect.login}</code> / <code>{DEMO_INPUT_PASSWORD}</code>
            </p>
            <p className="mt-1 text-sm text-muted">{architect.description}</p>
          </li>
        </ul>
      </section>

      <section className="mt-10 grid gap-8 sm:grid-cols-2">
        <div>
          <h2 className="font-serif text-2xl tracking-tight">Co opravdu funguje</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {WORKS.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-accent">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-serif text-2xl tracking-tight">Co je simulované nebo chybí</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {SIMULATED.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-muted">–</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-serif text-2xl tracking-tight">Jak demo předvést za pět minut</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          <li>
            Otevřete úvodní stránku s kanálem v adrese, např. <Link href="/?ref=ukazka">/?ref=ukazka</Link>, a ukažte
            nabídku obou služeb.
          </li>
          <li>
            Klikněte na „Domluvit konzultaci“, vyplňte formulář (klidně s fotkou) a odešlete – zobrazí se potvrzení.
          </li>
          <li>
            Přes „Vyzkoušet demo“ v hlavičce se přihlaste tlačítkem „Vyzkoušet jako {architect.label.toLowerCase()}“.
          </li>
          <li>
            V administraci je nová poptávka nahoře s kanálem „ukazka“. Změňte stav na „Proběhlo“, doplňte spokojenost a
            „koupil mininávrh“ a uložte – souhrn i tabulka kanálů se přepočítají.
          </li>
          <li>Po ukázce klikněte na „Přegenerovat demo data“ (tady nebo dole v administraci) – demo bude zase ve výchozím stavu.</li>
        </ol>
        {isAdmin(user) && (
          <div className="mt-4">
            <RegenerateDemoButton />
          </div>
        )}
      </section>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/prihlaseni" className="btn-primary">
          Vyzkoušet demo
        </Link>
        <Link href="/" className="btn">
          Úvodní stránka
        </Link>
      </div>
    </div>
  );
}
