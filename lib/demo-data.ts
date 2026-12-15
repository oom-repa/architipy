import type { ProductId, Status } from "./products.ts";

/**
 * Výchozí demo data: fiktivní poptávky klientů architektky Marie Návrhové (demo účet `architektka.marie`),
 * ať administrace není prázdná – různé stavy, kanály, spokojenost i koupené mininávrhy.
 *
 * Data se počítají relativně k okamžiku nahrání (`ago`), takže demo nikdy nevypadá zastarale.
 * Používá je seed při produkčním buildu (scripts/seed.mjs, jen doplní chybějící) a tlačítko
 * „Přegenerovat demo data“ v administraci (lib/demo-reset.ts, smaže vše a nahraje znovu).
 * Žádné testovací zbytky („test“, „E2E“, náhodné řetězce) – hlídá tests/demo-data.test.ts.
 */
export type DemoLead = {
  id: string;
  /** Stáří poptávky v hodinách vůči okamžiku nahrání. */
  agoHours: number;
  product: ProductId;
  status: Status;
  channel: string;
  name: string;
  email: string;
  phone: string;
  spaceType: string;
  problemDescription: string;
  locationArea: string;
  preferredTimes: string;
  notes: string | null;
  satisfaction: number | null;
  boughtMininavrh: boolean | null;
};

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const days = (n: number) => n * 24;

export const DEMO_LEADS: readonly DemoLead[] = [
  { id: id(1), agoHours: days(9), product: "konzultace", status: "probehlo", channel: "fb", name: "Jana Ukázková", email: "jana@example.com", phone: "+420 600 000 001", spaceType: "Byt", problemDescription: "Malý obývák s kuchyňským koutem, nevíme, kam dát gauč a jídelní stůl.", locationArea: "Praha 5", preferredTimes: "Všední dny po 17:00", notes: "Skici předány, zájem o mininávrh.", satisfaction: 9, boughtMininavrh: true },
  { id: id(2), agoHours: days(4), product: "konzultace", status: "domluveno", channel: "ig", name: "Petr Kovář", email: "petr@example.com", phone: "+420 600 000 002", spaceType: "Rodinný dům", problemDescription: "Chceme propojit kuchyň s obývacím pokojem, řešíme, zda jde zbourat příčku.", locationArea: "Beroun", preferredTimes: "Sobota dopoledne", notes: "Schůzka domluvená na čtvrtek 16:00.", satisfaction: null, boughtMininavrh: null },
  { id: id(3), agoHours: days(1), product: "mininavrh", status: "nova", channel: "direct", name: "Eva Vzorová", email: "eva@example.com", phone: "+420 600 000 003", spaceType: "Jedna místnost", problemDescription: "Dětský pokoj pro dvě děti, 11 m², potřebujeme dvě postele a pracovní místo.", locationArea: "Praha 4", preferredTimes: "Kdykoli kromě pondělí", notes: null, satisfaction: null, boughtMininavrh: null },
  { id: id(4), agoHours: days(30), product: "konzultace", status: "probehlo", channel: "makler", name: "Lucie Smyšlená", email: "lucie@example.com", phone: "+420 600 000 004", spaceType: "Byt", problemDescription: "Právě kupujeme byt 3+kk a chceme vědět, jestli půjde udělat z obýváku dva pokoje.", locationArea: "Praha 10", preferredTimes: "Středa nebo čtvrtek odpoledne", notes: "Doporučení od makléře. Skici předány, objednali mininávrh.", satisfaction: 10, boughtMininavrh: true },
  { id: id(5), agoHours: days(26), product: "konzultace", status: "probehlo", channel: "fb", name: "Martin Příkladný", email: "martin@example.com", phone: "+420 600 000 005", spaceType: "Byt", problemDescription: "Úzká předsíň a koupelna bez okna, hledáme lepší uspořádání.", locationArea: "Praha 3", preferredTimes: "Víkend", notes: "Stačily skici, mininávrh nechce.", satisfaction: 8, boughtMininavrh: false },
  { id: id(6), agoHours: days(21), product: "konzultace", status: "probehlo", channel: "skupina-bydleni", name: "Klára Modelová", email: "klara@example.com", phone: "+420 600 000 006", spaceType: "Rodinný dům", problemDescription: "Podkroví na přestavbu na ložnici a pracovnu, nevíme, kam se schody.", locationArea: "Říčany", preferredTimes: "Po 16:00", notes: "Přišla z facebookové skupiny o bydlení.", satisfaction: 9, boughtMininavrh: null },
  { id: id(7), agoHours: days(18), product: "mininavrh", status: "probehlo", channel: "kuchyne", name: "Tomáš Fiktivní", email: "tomas@example.com", phone: "+420 600 000 007", spaceType: "Byt", problemDescription: "Nová kuchyň v panelákovém bytě, chceme otevřít prostor do obýváku.", locationArea: "Praha 13", preferredTimes: "Úterý dopoledne", notes: "Doporučení z prodejny kuchyní. Návrh předán.", satisfaction: 9, boughtMininavrh: null },
  { id: id(8), agoHours: days(14), product: "konzultace", status: "no_show", channel: "google", name: "Ondřej Veselý", email: "ondrej@example.com", phone: "+420 600 000 008", spaceType: "Kancelář", problemDescription: "Malá kancelář pro čtyři lidi, potřebujeme víc úložného prostoru.", locationArea: "Brno", preferredTimes: "Pátek", notes: "Na schůzku nepřišel, nereaguje.", satisfaction: null, boughtMininavrh: null },
  { id: id(9), agoHours: days(11), product: "konzultace", status: "zruseno", channel: "ig", name: "Alena Šťastná", email: "alena@example.com", phone: "+420 600 000 009", spaceType: "Jedna místnost", problemDescription: "Ložnice s šatnou, nevíme, jestli se vejde šatní skříň.", locationArea: "Kladno", preferredTimes: "Kdykoli", notes: "Zrušila, vyřeší svépomocí.", satisfaction: null, boughtMininavrh: null },
  { id: id(10), agoHours: days(6), product: "konzultace", status: "domluveno", channel: "makler", name: "Filip Náhradní", email: "filip@example.com", phone: "+420 600 000 010", spaceType: "Byt", problemDescription: "Rekonstrukce bytu po babičce, chceme posunout kuchyň a zvětšit koupelnu.", locationArea: "Praha 6", preferredTimes: "Pondělí ráno", notes: "Schůzka domluvená na příští úterý 9:00.", satisfaction: null, boughtMininavrh: null },
  { id: id(11), agoHours: days(3), product: "konzultace", status: "kontaktovano", channel: "skupina-bydleni", name: "Hana Ilustrační", email: "hana@example.com", phone: "+420 600 000 011", spaceType: "Byt", problemDescription: "Obývák s pracovním koutem pro home office, ruší nás televize.", locationArea: "Praha 8", preferredTimes: "Večery", notes: "Volala jsem, čeká na potvrzení termínu.", satisfaction: null, boughtMininavrh: null },
  { id: id(12), agoHours: 2, product: "konzultace", status: "nova", channel: "fb", name: "David Beneš", email: "david@example.com", phone: "+420 600 000 012", spaceType: "Rodinný dům", problemDescription: "Zahradní domek jako pracovna, jak ho propojit s domem.", locationArea: "Mělník", preferredTimes: "Sobota", notes: null, satisfaction: null, boughtMininavrh: null },
];

/** Sloupce tabulky leads v pořadí, v jakém je vrací demoLeadValues. */
export const DEMO_LEAD_COLUMNS = [
  "id",
  "created_at",
  "product",
  "status",
  "channel",
  "name",
  "email",
  "phone",
  "space_type",
  "problem_description",
  "location_area",
  "preferred_times",
  "notes",
  "satisfaction",
  "bought_mininavrh",
] as const;

/** Datum vytvoření demo poptávky relativně k `now`. */
export function demoCreatedAt(lead: DemoLead, now: Date = new Date()) {
  return new Date(now.getTime() - lead.agoHours * 60 * 60 * 1000);
}

/**
 * Parametrizovaný INSERT všech demo poptávek (pro `pg`), data relativně k `now`.
 * `onConflict: "skip"` jen doplní chybějící (seed při buildu).
 */
export function demoLeadsInsert(now: Date = new Date(), onConflict: "skip" | "error" = "error") {
  const values: unknown[] = [];
  const rows = DEMO_LEADS.map((lead) => {
    const row = [
      lead.id,
      demoCreatedAt(lead, now),
      lead.product,
      lead.status,
      lead.channel,
      lead.name,
      lead.email,
      lead.phone,
      lead.spaceType,
      lead.problemDescription,
      lead.locationArea,
      lead.preferredTimes,
      lead.notes,
      lead.satisfaction,
      lead.boughtMininavrh,
    ];
    const placeholders = row.map((value) => {
      values.push(value);
      return `$${values.length}`;
    });
    // Enum sloupce potřebují přetypování z textu.
    placeholders[2] += "::lead_product";
    placeholders[3] += "::lead_status";
    return `(${placeholders.join(", ")})`;
  });
  const text =
    `INSERT INTO leads (${DEMO_LEAD_COLUMNS.join(", ")}) VALUES ${rows.join(", ")}` +
    (onConflict === "skip" ? " ON CONFLICT (id) DO NOTHING" : "");
  return { text, values };
}
