# Architipy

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

## Jak to funguje

- `/` – landing s nabídkou. Parametr `?ref=`, `utm_source` nebo `utm_campaign` uloží `proxy.ts` do cookie (30 dní).
- `/objednat` – poptávka (výběr služby, kontakt, popis, až 3 fotky zmenšené v prohlížeči). Server action `app/objednat/actions.ts` uloží lead s kanálem z cookie (jinak `direct`).
- `/hotovo` – potvrzení. Žádný e-mail se neposílá.
- `/admin` – po přihlášení (`/prihlaseni`): metriky, rozpad podle kanálu, filtr, úprava stavu, poznámky, spokojenosti a „koupil mininávrh“; u proběhlé schůzky pole „Co by příště pomohlo vědět předem?“ a dole posledních 20 zpětných vazeb.
- Zpětná vazba: tlačítko vpravo dole na každé stránce (Chyba / Nápad / Dojem, diktování, nepovinné „Kdo jste“), na `/hotovo` otázka „Co vás málem odradilo?“ (palec + věta, jednou za návštěvu). `POST /api/feedback` uloží do tabulky `feedback` s kanálem z cookie, poptávkou, účtem, rolí, verzí (commit), prohlížečem, oknem a poslední chybou z konzole; s `FEEDBACK_GITHUB_TOKEN` založí i issue v `FEEDBACK_GITHUB_REPO` (výchozí `oom-repa/zpetna-vazba`) se štítkem `architipy`. Osobní odkaz `?od=jmeno` se uloží do cookie a přidá ke zpětné vazbě.

## Struktura

- `lib/products.ts` – nabídka, ceny, stavy a čtení kanálu z URL (vše na jednom místě)
- `lib/metrics.ts` – souhrn pro administraci
- `lib/feedback.ts` + `lib/feedback-format.ts` – uložení zpětné vazby a issue na GitHubu; `components/feedback-*.tsx`, `components/after-order-question.tsx` – panel a otázka
- `lib/schema.ts` + `migrations/NNN_*.sql` – tabulky `leads` a `feedback`; `scripts/migrate.mjs` migrace spouští (na Vercelu při produkčním buildu)
- `lib/storage.ts` – nahrání fotky a podepsané odkazy pro administraci
- `lib/auth.ts` – Neon Auth (`requireAdmin()` v administraci)
- `seed.sql` – tři fiktivní poptávky
- `tests/` – `node --test`

Vyzkoušení: na přihlašovací stránce jméno `demo` a heslo `demo` – server je přeloží na demo účet `demo@architipy-demo.cz` s fiktivními daty (`lib/demo-account.ts`), jeho heslo je v env `DEMO_PASSWORD`.

## Spuštění

```bash
cp .env.example .env.local   # hodnoty z Neon konzole
npm install
npm run db:migrate && npm run db:seed
npm run dev
npm test && npm run lint && npm run build
```

Adminem je jen účet, jehož e-mail je v `ADMIN_EMAILS` (čárkami oddělený seznam); ostatní přihlášení do `/admin` nesmí. Admin účet se zaregistruje přes `POST /api/auth/sign-up/email` (e-mail musí být v `ALLOWED_EMAILS`).

Registrace jen pro e-maily nebo domény z env `ALLOWED_EMAILS` (čárkami, např. `jan@firma.cz,@mildblue.cz`; prázdné = nikdo, přihlášení existujících účtů funguje dál): `app/api/auth/[...path]` dá hezkou hlášku, skutečnou kontrolu dělá blokující webhook Neon Auth `user.before_create` (`app/api/neon-auth-webhook`, `lib/neon-auth-webhook.ts`), nastavený v Neon Auth na `https://<adresa appky>/api/neon-auth-webhook`.

## Nasazení (Vercel)

Projekt napojený na repo, framework **Next.js**, region `fra1`, build command `npm run vercel-build`, proměnné z `.env.example` jako *sensitive*. V Neonu přidat produkční adresu do *Auth → trusted domains*. Každý push do `master` nasazuje. Postup: `PLAYBOOK.md` v `oom-repa/factory`.

Docker: `docker build -t architipy . && docker run -p 3000:3000 --env-file .env.local architipy` (migrace proběhnou při startu).
