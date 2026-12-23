import Link from "next/link";
import { PRODUCTS, PRODUCT_IDS, formatPrice } from "@/lib/products";
import { VisitCounter } from "@/components/visit-counter";

const STEPS = [
  { title: "Popíšete problém", text: "Krátký formulář, klidně z mobilu. Přidat můžete i pár fotek." },
  { title: "Domluvíme schůzku", text: "Architektka se vám ozve a domluvíte termín i místo." },
  { title: "Řešení na místě", text: "Projdete prostor spolu, vzniknou skici a jasný další krok." },
];

const EXAMPLES = [
  "Jak rozmístit nábytek v obýváku, aby se v něm dalo žít",
  "Zda zbourat příčku mezi kuchyní a pokojem",
  "Jak využít malý dětský pokoj pro dvě děti",
  "Co s nevyužitou chodbou nebo podkrovím",
];

export default function Home() {
  return (
    <>
      <VisitCounter />
      <section className="mx-auto max-w-5xl px-5 pt-14 pb-16 sm:pt-24">
        <p className="eyebrow">Architektka pro běžné bydlení</p>
        <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight tracking-tight sm:text-6xl">
          Rada od architektky. Rychle, osobně a za pár tisíc.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted">
          Nepotřebujete hned velký projekt. Často stačí jedna schůzka nad konkrétním problémem – rozmístění nábytku,
          úprava dispozice nebo drobná rekonstrukce.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link href="/objednat" className="btn-primary">
            Domluvit konzultaci
          </Link>
          <span className="text-sm text-muted">od {formatPrice(PRODUCTS.konzultace.price)}</span>
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-5xl gap-8 px-5 py-14 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <div key={step.title}>
              <span className="font-serif text-3xl text-accent">{i + 1}</span>
              <h2 className="mt-2 font-semibold">{step.title}</h2>
              <p className="mt-1 text-muted">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-16">
        <p className="eyebrow">Nabídka</p>
        <h2 className="mt-3 font-serif text-3xl tracking-tight">Vyberte, co potřebujete</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {PRODUCT_IDS.map((id) => {
            const p = PRODUCTS[id];
            return (
              <article key={id} className="card flex flex-col p-6 sm:p-8">
                <h3 className="font-serif text-2xl">{p.name}</h3>
                <p className="mt-1 text-muted">{p.tagline}</p>
                <p className="mt-5 text-3xl font-semibold tracking-tight">{formatPrice(p.price)}</p>
                <p className="mt-4 text-sm leading-relaxed text-muted">{p.description}</p>
                <ul className="mt-5 space-y-2 text-sm">
                  {p.points.map((point) => (
                    <li key={point} className="flex gap-2">
                      <span className="text-accent">—</span>
                      {point}
                    </li>
                  ))}
                </ul>
                <Link href={`/objednat?produkt=${id}`} className="btn-primary mt-8">
                  Domluvit {id === "konzultace" ? "konzultaci" : "mininávrh"}
                </Link>
              </article>
            );
          })}
        </div>
        <p className="mt-5 text-sm text-muted">Platí se až po schůzce, přímo architektce. Online se nic neplatí.</p>
      </section>

      <section className="border-t border-line bg-white">
        <div className="mx-auto grid max-w-5xl gap-10 px-5 py-16 sm:grid-cols-2">
          <div>
            <p className="eyebrow">S čím pomůžeme</p>
            <h2 className="mt-3 font-serif text-3xl tracking-tight">Malé otázky, které rozhodují o tom, jak se bydlí</h2>
          </div>
          <ul className="divide-y divide-line">
            {EXAMPLES.map((example) => (
              <li key={example} className="py-3">
                {example}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-20 text-center">
        <h2 className="font-serif text-3xl tracking-tight">Začněte jednou schůzkou</h2>
        <p className="mx-auto mt-3 max-w-xl text-muted">
          Vyplnění zabere dvě minuty. Architektka se vám ozve a domluvíte termín i místo.
        </p>
        <Link href="/objednat" className="btn-primary mt-8">
          Domluvit konzultaci
        </Link>
      </section>
    </>
  );
}
