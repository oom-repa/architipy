# Architipy

Prototyp pro pilot: web, kde si lidé domluví osobní konzultaci s architektkou, a administrace, která ukazuje, ze kterého kanálu poptávky přicházejí. Platba i komunikace s klientem probíhají mimo appku. Zadání: [Trello karta](https://trello.com/c/xG2rZDiV).

**Stack:** Next.js 16 (App Router) + TypeScript + Tailwind, Neon Postgres + Drizzle (jen query builder), Neon Auth (jen admin, registrace vypnutá), Neon Object Storage (fotky, privátní bucket `lead-photos`). Hosting Vercel (`fra1`), `Dockerfile` jako záložní cesta.

## Jak to funguje

- `/` – landing s nabídkou. Parametr `?ref=`, `utm_source` nebo `utm_campaign` uloží `proxy.ts` do cookie (30 dní).
- `/objednat` – poptávka (výběr služby, kontakt, popis, až 3 fotky zmenšené v prohlížeči). Server action `app/objednat/actions.ts` uloží lead s kanálem z cookie (jinak `direct`).
- `/hotovo` – potvrzení. Žádný e-mail se neposílá.
- `/admin` – po přihlášení (`/prihlaseni`): metriky, rozpad podle kanálu, filtr, úprava stavu, poznámky, spokojenosti a „koupil mininávrh“.

## Struktura

- `lib/products.ts` – nabídka, ceny, stavy a čtení kanálu z URL (vše na jednom místě)
- `lib/metrics.ts` – souhrn pro administraci
- `lib/schema.ts` + `migrations/NNN_*.sql` – tabulka `leads`; `scripts/migrate.mjs` migrace spouští (na Vercelu při produkčním buildu)
- `lib/storage.ts` – nahrání fotky a podepsané odkazy pro administraci
- `lib/auth.ts` – Neon Auth (`requireAdmin()` v administraci)
- `seed.sql` – tři fiktivní poptávky
- `tests/` – `node --test`

## Spuštění

```bash
cp .env.example .env.local   # hodnoty z Neon konzole
npm install
npm run db:migrate && npm run db:seed
npm run dev
npm test && npm run lint && npm run build
```

Adminem je jen účet, jehož e-mail je v `ADMIN_EMAILS` (čárkami oddělený seznam); ostatní přihlášení do `/admin` nesmí. Admin účet: v Neon Auth je registrace vypnutá. Nový účet = dočasně povolit registraci (Neon → Auth → Email & password), zaregistrovat přes `POST /api/auth/sign-up/email` a registraci zase vypnout.

## Nasazení (Vercel)

Projekt napojený na repo, framework **Next.js**, region `fra1`, build command `npm run vercel-build`, proměnné z `.env.example` jako *sensitive*. V Neonu přidat produkční adresu do *Auth → trusted domains*. Každý push do `master` nasazuje. Postup: `PLAYBOOK.md` v `oom-repa/factory`.

Docker: `docker build -t architipy . && docker run -p 3000:3000 --env-file .env.local architipy` (migrace proběhnou při startu).
