import Link from "next/link";
import { FloorPlan } from "@/components/floor-plan";
import { ArrowIcon } from "@/components/icons";
import { VisitCounter } from "@/components/visit-counter";
import { PRODUCTS, PRODUCT_IDS, formatPrice } from "@/lib/products";
import { nbsp } from "@/lib/typography";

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
    <div className="text-[17px] leading-[1.55]">
      <VisitCounter />
      <section className="raster border-b border-ink">
        <div className="container-page flex flex-wrap items-center gap-x-16 gap-y-14 py-14 md:pt-24 md:pb-[104px]">
          <div className="flex min-w-0 flex-[1.3_1_520px] flex-col gap-8">
            <h1 className="display">{nbsp("Rada od architektky. Rychle, osobně a za pár tisíc.")}</h1>
            <p className="max-w-[560px] text-xl leading-normal text-muted">
              {nbsp(
                "Nepotřebujete hned velký projekt. Často stačí jedna schůzka nad konkrétním problémem – rozmístění nábytku, úprava dispozice nebo drobná rekonstrukce.",
              )}
            </p>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link href="/objednat" className="btn-primary min-h-[60px] gap-3.5 px-7">
                Domluvit konzultaci
                <ArrowIcon />
              </Link>
              <span className="font-mono text-[15px] text-muted">
                od {formatPrice(PRODUCTS.konzultace.price)} · platba až po schůzce
              </span>
            </div>
          </div>
          <div className="min-w-0 flex-[1_1_380px] border border-ink bg-white p-3 sm:p-5">
            <FloorPlan />
          </div>
        </div>
      </section>

      <section id="postup" className="border-b border-ink bg-band">
        <div className="container-page grid gap-x-8 gap-y-10 py-12 md:grid-cols-3 md:pt-14 md:pb-[60px]">
          {STEPS.map((step, i) => (
            <div key={step.title} className="flex items-start gap-6">
              <span
                aria-hidden="true"
                className="font-display text-[64px] leading-[0.9] font-medium tracking-[-0.04em] text-accent"
              >
                {i + 1}
              </span>
              <div className="flex flex-col gap-2">
                <h2 className="text-[22px] leading-[1.55] font-semibold tracking-[-0.01em]">{step.title}</h2>
                <p className="text-muted">{nbsp(step.text)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="nabidka" className="border-b border-ink">
        <div className="container-page flex flex-col gap-10 py-16 md:gap-14 md:pt-28 md:pb-[104px]">
          <h2 className="text-[clamp(34px,4vw,56px)] leading-[1.05] font-medium tracking-[-0.03em]">
            Vyberte, co potřebujete
          </h2>
          <div className="grid border border-ink md:grid-cols-2">
            {PRODUCT_IDS.map((id) => {
              const p = PRODUCTS[id];
              const main = id === "konzultace"; // hlavní volba na černém podkladu
              return (
                <article key={id} className={`flex flex-col gap-7 p-6 sm:p-8 lg:p-12 ${main ? "bg-ink text-white" : "bg-white"}`}>
                  <div className="flex flex-col gap-2">
                    <h3 className="text-[34px] leading-tight font-medium tracking-[-0.02em]">{p.name}</h3>
                    <p className={main ? "text-[#c3c8c4]" : "text-faint"}>{nbsp(p.tagline)}</p>
                  </div>
                  <p className={main ? "text-[#e4e7e3]" : "text-[#2e3230]"}>{nbsp(p.description)}</p>
                  <ul className={`divide-y border-y ${main ? "divide-[#4a4f4c] border-[#4a4f4c]" : "divide-line-strong border-line-strong"}`}>
                    {p.points.map((point) => (
                      <li key={point} className="py-[13px]">
                        {nbsp(point)}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex flex-wrap items-end justify-between gap-5 pt-3">
                    <p className="font-display text-5xl leading-none font-medium tracking-[-0.04em] whitespace-nowrap lg:text-[56px]">
                      {formatPrice(p.price)}
                    </p>
                    <Link href={`/objednat?produkt=${id}`} className={main ? "btn-inverse" : "btn min-h-14 px-6"}>
                      Domluvit {main ? "konzultaci" : "mininávrh"}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
          <p className="font-mono text-[15px] text-muted">Platí se až po schůzce, přímo architektce. Online se nic neplatí.</p>
        </div>
      </section>

      <section className="border-b border-ink bg-band">
        <div className="container-page flex flex-wrap gap-x-20 gap-y-10 py-16 md:py-[104px]">
          <h2 className="min-w-0 flex-[1_1_400px] text-[clamp(32px,3.4vw,48px)] leading-[1.08] font-medium tracking-[-0.03em] text-balance">
            {nbsp("Malé otázky, které rozhodují o tom, jak se bydlí")}
          </h2>
          <ul className="min-w-0 flex-[1.2_1_480px] divide-y divide-ink border-y border-ink text-[21px] leading-[1.35]">
            {EXAMPLES.map((example) => (
              <li key={example} className="px-3 py-[22px] hover:bg-white">
                {nbsp(example)}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="raster-dark bg-ink text-white">
        <div className="container-page flex flex-wrap items-end justify-between gap-x-16 gap-y-10 py-20 md:py-[120px]">
          <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-5">
            <h2 className="display">Začněte jednou schůzkou</h2>
            <p className="max-w-[520px] text-xl leading-normal text-[#c3c8c4]">
              {nbsp("Vyplnění zabere dvě minuty. Architektka se vám ozve a domluvíte termín i místo.")}
            </p>
          </div>
          <Link href="/objednat" className="btn-inverse min-h-[60px] gap-3.5 px-7">
            Domluvit konzultaci
            <ArrowIcon />
          </Link>
        </div>
      </section>
    </div>
  );
}
