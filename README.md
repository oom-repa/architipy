# Architipy

**Běží na:** https://architipy.vercel.app

Prototyp pro pilot: web, kde si lidé domluví osobní konzultaci s architektkou, a administrace, která ukazuje, ze kterého kanálu poptávky přicházejí. Platba i komunikace s klientem probíhají mimo appku.

**Stack:** Next.js 16 (App Router) + TypeScript + Tailwind, Neon Postgres + Drizzle (jen query builder), Neon Auth (jen admin, registrace vypnutá), Neon Object Storage (fotky, privátní bucket `lead-photos`). Hosting Vercel (`fra1`), `Dockerfile` jako záložní cesta.

## Kontext

Co appka řeší a proč. Tahle sekce je zadání pro vývojáře a coding agenty; zbytek README popisuje, co je hotové a jak to spustit.

### Problém
Architekti dělají jen velké projekty. Lidé, kteří potřebují poradit s rozmístěním nábytku, dispozicí nebo drobnou rekonstrukcí, nemají kde za rozumnou cenu získat radu a bojí se drahých chyb. Architekti přitom takové rychlé skici neformálně dělají známým u kávy.

### Pro koho
Klienti: běžní lidé řešící bydlení. Nabídka: architekti, v pilotu jedna architektka.

### Co má appka dělat
- Úvodní stránka: co služba je, oba produkty s cenami a tlačítko k objednání. Při načtení zachytí kanál z adresy (`ref`, `utm_source`, `utm_campaign`), uloží do cookie a zapíše k poptávce; bez parametru `direct`.
- Dva produkty v konfiguraci na jednom místě: Rychlá konzultace (osobní schůzka, architektka skicuje na místě) a Mininávrh (podrobnější řešení dispozice nebo části bytu), nabízený jako pokračování.
- Objednávka: výběr produktu, jméno, e-mail, telefon, typ prostoru, popis problému, oblast schůzky, preferované termíny, volitelně 1–3 fotky. Fotky nesmí blokovat odeslání.
- Potvrzení: ozve se architektka a domluví termín i místo.
- Administrace po přihlášení: souhrn (poptávky celkem, podle kanálu, podíl proběhlých, průměrná spokojenost, podíl s koupeným mininávrhem), seznam s filtrem podle stavu a kanálu, u poptávky změna stavu, poznámka, spokojenost 1–10 a „koupil mininávrh“.
- Kanál je nejdůležitější pole. Bez něj je pilot slepý.

### Co záměrně není v rozsahu
- Platby, e-maily, účty pro klienty, automatické párování (je jedna architektka), chat, nahrávání výstupů a workflow úprav, další architekti, hodnocení, vyhledávání, AI, analytické knihovny.

### Hotovo, když
1. Návštěvník přijde přes `/?ref=fb`, vybere produkt, vyplní formulář, volitelně nahraje fotku a vidí potvrzení.
2. Poptávka je v administraci s kanálem `fb`.
3. Admin změní stav, přidá poznámku, doplní spokojenost a „koupil mininávrh“.
4. Souhrn ukazuje počty podle kanálu a konverzi. Vše česky, na mobilu, nikde platba ani e-mail.

### Kde je potenciál a co má prototyp ověřit
- Smysl pilotu není vydělat. Má ukázat, jestli lidé za osobní rychlou radu zaplatí, jestli je schůzka nadchne a hlavně jestli se klienti dají sehnat levně, bez placené reklamy.
- Celý byznys stojí na ceně získání zákazníka. Proto appka měří kanály a pilot zkouší organické cesty a partnerství (skupiny o bydlení, makléři, hypoteční poradci, prodejny kuchyní).
- Provize z konzultací je malá. Větší peníze jsou v předání klienta do plné zakázky, v balíčcích a ve firemních odběratelích.
- Pilot: zhruba šest týdnů, jednotky až deset zaplacených schůzek, platba vždy předem, žádné schůzky zdarma. Zelená, když je dost zaplacených schůzek, vysoká spokojenost a aspoň jeden levný kanál.
- Stejný základ používá appka pro fyzioterapeuty.

### Rizika a hranice
- Obcházení platformy: po první schůzce pokračují klient a architekt napřímo. Počítat s tím, vydělávat na první konzultaci a na předání zakázky.
- Nákup je jednou za život, opakování je nízké. Náhradou zdarma jsou rady z internetových skupin.
- Ceny a texty jsou v konfiguraci; podrobná ekonomika a postup pilotu do repa nepatří.
- Platba i komunikace s klientem probíhají mimo appku.

### Zásady pro prototyp
- Řeší se hlavní průchod, ne okrajové stavy. Appka má vypadat jako hotový produkt, uvnitř zůstat jednoduchá.
- Nemusí být v produkční kvalitě, ale musí jít snadno hlásit a rychle opravovat chyby.
- Rozhoduje, jestli prototyp ukáže podnikatelský potenciál nápadu.
- Repo je veřejné: žádná tajemství, v seedu jen vymyšlená data.

## Demo

Stejný text je v appce na stránce `/o-demu` („O tomto demu“, odkaz z přihlašovací stránky, z administrace a z patičky).

**K čemu aplikace slouží.** Architipy je web, kde si lidé domluví krátkou osobní konzultaci s architektkou – nad rozmístěním nábytku, dispozicí nebo drobnou rekonstrukcí. Architektka v administraci vidí poptávky a hlavně to, ze kterého kanálu přišly, takže pilot ukáže, odkud se dají klienti získat. Platba i domluva termínu probíhají mimo aplikaci.

**Role.**
- Klient (zákazník) – bez přihlášení: úvodní stránka s nabídkou, objednávka, potvrzení.
- Architektka Marie (`architektka.marie` / `demo`) – provozuje službu: administrace s poptávkami jejích klientů, kanály a tržbami.

**Co opravdu funguje.**
- Úvodní stránka s nabídkou obou služeb a zachycením kanálu z adresy (`?ref=`, `utm_source`, `utm_campaign`) – kanál se uloží k poptávce, bez parametru `direct`.
- Objednávkový formulář: výběr služby, kontakt, popis problému, oblast, termíny a až 3 fotky. Poptávka se opravdu uloží do databáze.
- Administrace architektky: souhrn (poptávky, konverze, spokojenost, mininávrhy), seznam poptávek s detailem a filtrem podle stavu a kanálu, na záložce „Kanály“ rozpad s návštěvami, náklady a cenou získání zákazníka.
- Úprava poptávky: stav, interní poznámka, spokojenost 1–10, „koupil mininávrh“ a poznatek po schůzce.
- Zpětná vazba tlačítkem vpravo dole na každé stránce – ukládá se a je vidět v administraci na záložce „Zpětná vazba“.
- Přegenerování demo dat jedním tlačítkem v administraci na záložce „Zpětná vazba“ – vrátí demo do výchozího stavu s daty k dnešku.

**Co je simulované nebo chybí.**
- Všechny poptávky, jména, e-maily a telefony v demu jsou vymyšlené.
- Platba neprobíhá – v reálném provozu se platí mimo aplikaci. „Tržby“ v administraci se jen dopočítávají z ceníku u proběhlých schůzek.
- Žádné e-maily ani SMS se neposílají – architektka se klientovi ozve sama, mimo aplikaci.
- Klient nemá účet – objednává bez přihlášení. Přihlašuje se jen architektka.
- V pilotu je jedna architektka, poptávky se nepřiřazují mezi více architektů.
- Záměrně chybí: chat s klientem, nahrávání výstupů, hodnocení architektů, vyhledávání.

**Jak demo předvést za pět minut.**
1. Otevřete úvodní stránku s kanálem v adrese, např. `/?ref=ukazka`, a ukažte nabídku obou služeb.
2. Klikněte na „Domluvit konzultaci“, vyplňte formulář (klidně s fotkou) a odešlete – zobrazí se potvrzení.
3. Přes „Vyzkoušet demo“ v hlavičce se přihlaste tlačítkem „Vyzkoušet jako architektka marie“.
4. V administraci je nová poptávka nahoře s kanálem `ukazka`. Změňte stav na „Proběhlo“, doplňte spokojenost a „koupil mininávrh“ a uložte – souhrn i záložka „Kanály“ se přepočítají.
5. Po ukázce v administraci na záložce „Zpětná vazba“ klikněte na „Přegenerovat demo data“ – demo bude zase ve výchozím stavu.

## Jak to funguje

- `/` – landing s nabídkou. Parametr `?ref=`, `utm_source` nebo `utm_campaign` uloží `proxy.ts` do cookie (30 dní).
- `/objednat` – poptávka (výběr služby, kontakt, popis, až 3 fotky zmenšené v prohlížeči). Server action `app/objednat/actions.ts` uloží lead s kanálem z cookie (jinak `direct`).
- `/hotovo` – potvrzení. Žádný e-mail se neposílá.
- Formulář vyžaduje souhlas se zpracováním údajů, informace jsou na `/zpracovani-udaju`.
- Akvizice podle kanálu (`lib/acquisition.ts`): `components/visit-counter.tsx` započítá návštěvu úvodní stránky (`POST /api/visit`, čítač po dnech), náklady a hranici CAC zadává admin na `/admin/kanaly`.
- `/o-demu` – „O tomto demu“: co je funkční, co simulované a postup ukázky (text jako sekce Demo výše).
- `/admin` – po přihlášení (`/prihlaseni`), tři záložky. Poptávky: metriky, filtr stavu a kanálu, tabulka a detail vybrané poptávky (`?stav=`, `?kanal=`, `?id=`) s úpravou stavu, poznámky, spokojenosti a „koupil mininávrh“, u proběhlé schůzky pole „Co by příště pomohlo vědět předem?“. `/admin/kanaly`: rozpad podle kanálu, náklady a hranice CAC. `/admin/zpetna-vazba`: posledních 20 zpětných vazeb a „Přegenerovat demo data“.
- Zpětná vazba: tlačítko vpravo dole na každé stránce (Chyba / Nápad / Dojem, diktování, nepovinné „Kdo jste“), na `/hotovo` otázka „Co vás málem odradilo?“ (palec + věta, jednou za návštěvu). `POST /api/feedback` uloží do tabulky `feedback` s kanálem z cookie, poptávkou, účtem, rolí, verzí (commit), prohlížečem, oknem a poslední chybou z konzole; s `FEEDBACK_GITHUB_TOKEN` založí i issue v `FEEDBACK_GITHUB_REPO` (výchozí `oom-repa/zpetna-vazba`) se štítkem `architipy`. Osobní odkaz `?od=jmeno` se uloží do cookie a přidá ke zpětné vazbě.

## Struktura

- `lib/products.ts` – nabídka, ceny, stavy a čtení kanálu z URL (vše na jednom místě)
- `app/globals.css` – barvy, písma a společné třídy vzhledu (`.btn`, `.input`, `.card`, `.title`…)
- `lib/lead-filters.ts` – skupiny stavů a adresy filtrů v administraci
- `lib/metrics.ts` – souhrn pro administraci (vč. tržeb z proběhlých schůzek)
- `lib/feedback.ts` + `lib/feedback-format.ts` – uložení zpětné vazby a issue na GitHubu; `components/feedback-*.tsx`, `components/after-order-question.tsx` – panel a otázka
- `lib/schema.ts` + `migrations/NNN_*.sql` – tabulky `leads` a `feedback`; `scripts/migrate.mjs` migrace spouští (na Vercelu při produkčním buildu, po nich seed a demo účty)
- `lib/storage.ts` – nahrání fotky a podepsané odkazy pro administraci
- `lib/auth.ts` – Neon Auth (`requireAdmin()` v administraci)
- `lib/demo-data.ts` – dvanáct fiktivních poptávek pro demo (různé stavy a kanály, data relativně k dnešku), nahrává je seed při buildu; `lib/demo-reset.ts` – „Přegenerovat demo data“
- `lib/demo-account.ts`, `lib/demo-bootstrap.ts` – demo účty a jejich automatické založení
- `tests/` – `node --test`

## Demo přihlášení

Každá role, která se přihlašuje, má vlastní personalizovaný demo účet – přihlašovací jméno je role + křestní jméno (seznam v `lib/demo-account.ts`, na přihlašovací stránce jako tlačítka „Vyzkoušet jako …“). Heslo je u všech `demo`.

| Jméno | Heslo | Role |
| --- | --- | --- |
| `architektka.marie` | `demo` | architektka / provozovatel – v appce „Ing. arch. Marie Návrhová“; administrace s poptávkami jejích klientů v různých stavech, kanály a tržbami (`lib/demo-data.ts`) |

Klient se nepřihlašuje – jeho stranu jde projít bez účtu přes `/objednat`. Skryté aliasy (na stránce se neukazují): `provozovatel`, původní `demo` a `demo1`, všechny s heslem `demo`.

- Server (`app/api/auth/[...path]`) přeloží jméno na skrytý technický e-mail (`demo@architipy-demo.cz`) a skutečné heslo z env `DEMO_PASSWORD`. Demo účet má přístup do administrace natvrdo v kódu (`isAdmin` v `lib/auth.ts`), bez `ADMIN_EMAILS`. V appce se místo e-mailu ukazuje jeho jméno (`displayName`).
- Účty se zakládají samy, idempotentně (`lib/demo-bootstrap.ts`): při produkčním buildu (`scripts/demo-accounts.mjs` po migracích a seedu) a pojistkou při prvním přihlášení demo účtu, pokud ještě neexistuje. Používá oficiální endpoint Neon Auth `sign-up/email` s hlavičkou Origin z trusted domains (produkční adresa, záložně localhost), takže hash hesla počítá sám Neon Auth. Demo e-maily projdou kontrolou `ALLOWED_EMAILS` i webhookem natvrdo. Kdyby Neon Auth vyžadoval ověření e-mailu, demo e-maily se v `neon_auth.user` označí jako ověřené; zároveň se tam srovná zobrazované jméno.
- Ukázková data (`lib/demo-data.ts`) se nahrají samy při produkčním buildu (`scripts/seed.mjs`, jen doplní chybějící – `ON CONFLICT DO NOTHING`).
- **Přegenerovat demo data** – tlačítko v administraci na záložce „Zpětná vazba“ (po potvrzení): v jedné transakci smaže všechny poptávky, nahraje výchozí sadu s daty relativně k dnešku, idempotentně dozaloží demo účty všech rolí a smaže fotky smazaných poptávek. Zpětná vazba (tabulka `feedback`) zůstává. Výchozí sada nesmí obsahovat testovací zbytky – hlídá `tests/demo-data.test.ts`.
- Automatické testy (`npm test`) databázi nepoužívají, takže v demo datech nic nezanechají.

## Spuštění

```bash
cp .env.example .env.local   # hodnoty z Neon konzole
npm install
npm run db:migrate && npm run db:seed && npm run db:demo-accounts   # na Vercelu samo při buildu
npm run dev
npm test && npm run lint && npm run build
```

Adminem je jen účet, jehož e-mail je v `ADMIN_EMAILS` (čárkami oddělený seznam); ostatní přihlášení do `/admin` nesmí. Admin účet se zaregistruje přes `POST /api/auth/sign-up/email` (e-mail musí být v `ALLOWED_EMAILS`).

Registrace jen pro e-maily nebo domény z env `ALLOWED_EMAILS` (čárkami, např. `jan@firma.cz,@mildblue.cz`; prázdné = nikdo, přihlášení existujících účtů funguje dál): `app/api/auth/[...path]` dá hezkou hlášku, skutečnou kontrolu dělá blokující webhook Neon Auth `user.before_create` (`app/api/neon-auth-webhook`, `lib/neon-auth-webhook.ts`), nastavený v Neon Auth na `https://<adresa appky>/api/neon-auth-webhook`.

## Nasazení (Vercel)

Projekt napojený na repo, framework **Next.js**, region `fra1`, build command `npm run vercel-build`, proměnné z `.env.example` jako *sensitive*. V Neonu přidat produkční adresu do *Auth → trusted domains*. Každý push do `master` nasazuje. Postup: `PLAYBOOK.md` v `oom-repa/factory`.

Docker: `docker build -t architipy . && docker run -p 3000:3000 --env-file .env.local architipy` (migrace a seed proběhnou při startu, demo účet se založí při prvním přihlášení).
