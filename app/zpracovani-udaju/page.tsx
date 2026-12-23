import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Zpracování údajů – Architipy" };

/** Krátká informace ke souhlasu v objednávkovém formuláři. */
export default function DataProcessingPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-8 px-5 py-14">
      <h1 className="font-serif text-4xl tracking-tight">Jak zacházíme s vašimi údaji</h1>

      <p className="card p-4 text-sm">
        Tohle je ukázková verze aplikace s veřejným demo přístupem: co do formuláře napíšete, uvidí každý, kdo si demo vyzkouší.
        Nezadávejte sem prosím skutečné osobní údaje.
      </p>

      <section>
        <h2 className="font-serif text-2xl tracking-tight">Co ukládáme</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>jméno, e-mail a telefon,</li>
          <li>typ prostoru, popis toho, co řešíte, a fotky, pokud je přiložíte,</li>
          <li>oblast, časy, které se vám hodí, a kanál, přes který jste přišli.</li>
        </ul>
      </section>

      <section>
        <h2 className="font-serif text-2xl tracking-tight">Proč a kdo je vidí</h2>
        <p className="mt-3">Aby se vám architektka mohla ozvat, připravit se a domluvit schůzku. K ničemu jinému je nepoužíváme a nikomu dalšímu je nepředáváme.</p>
        <p className="mt-3">Vidí je architektka, která se vám ozve.</p>
      </section>

      <section>
        <h2 className="font-serif text-2xl tracking-tight">Vaše práva</h2>
        <p className="mt-3">
          Souhlas můžete kdykoli odvolat a požádat o výpis, opravu nebo smazání údajů. Napište nám přes tlačítko „Zpětná vazba“
          vpravo dole.
        </p>
      </section>

      <Link href="/objednat" className="btn">
        Zpět na objednávku
      </Link>
    </div>
  );
}
