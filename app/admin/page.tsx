import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, type SQL } from "drizzle-orm";
import { RegenerateDemoButton } from "@/components/regenerate-demo-button";
import { SignOutButton } from "@/components/sign-out-button";
import { withAcquisition } from "@/lib/acquisition";
import { loadAcquisition } from "@/lib/acquisition-db";
import { requireAdmin } from "@/lib/auth";
import { displayName } from "@/lib/demo-account";
import { db } from "@/lib/db";
import { FEEDBACK_KINDS, PREP_WISH_QUESTION } from "@/lib/feedback-format";
import { formatPercent, summarize } from "@/lib/metrics";
import { formatPrice, PRODUCTS, STATUSES, STATUS_IDS, type Status } from "@/lib/products";
import { feedback, leads, type Lead } from "@/lib/schema";
import { photoUrl } from "@/lib/storage";
import { saveAcquisition, updateLead } from "./actions";

export const metadata: Metadata = { title: "Administrace – Architipy" };

type Filters = { stav?: string; kanal?: string; obnoveno?: string };

export default async function AdminPage({ searchParams }: { searchParams: Promise<Filters> }) {
  const user = await requireAdmin();
  const { stav, kanal, obnoveno } = await searchParams;

  const all = await db().select().from(leads).orderBy(desc(leads.createdAt));
  const stats = summarize(all);
  const acquisition = await loadAcquisition();
  const channels = withAcquisition(stats.channels, acquisition, { total: 0, done: 0, revenue: 0 });

  const where: SQL[] = [];
  if (stav && STATUS_IDS.includes(stav as Status)) where.push(eq(leads.status, stav as Status));
  if (kanal) where.push(eq(leads.channel, kanal));
  const shown = where.length
    ? await db().select().from(leads).where(and(...where)).orderBy(desc(leads.createdAt))
    : all;

  const recentFeedback = await db().select().from(feedback).orderBy(desc(feedback.createdAt)).limit(20);

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="eyebrow">Administrace</p>
          <h1 className="mt-2 font-serif text-3xl tracking-tight">Poptávky</h1>
        </div>
        <div className="flex gap-4 text-sm text-muted">
          <span>{displayName(user)}</span>
          <Link href="/o-demu" className="hover:text-ink">
            O tomto demu
          </Link>
          <SignOutButton />
        </div>
      </div>

      {obnoveno && (
        <p className="card mt-6 border-accent p-4 text-sm" role="status">
          Demo data jsou přegenerovaná – {obnoveno} výchozích poptávek s daty k dnešku a demo účty všech rolí.
        </p>
      )}

      <section className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Stat label="Leadů celkem" value={String(stats.total)} />
        <Stat label="Tržby" value={formatPrice(stats.revenue)} hint="z proběhlých schůzek" />
        <Stat label="Konverze (proběhlo)" value={formatPercent(stats.conversion)} hint={`${stats.done} z ${stats.total}`} />
        <Stat
          label="Prům. spokojenost"
          value={stats.avgSatisfaction == null ? "–" : `${stats.avgSatisfaction.toFixed(1)} / 10`}
        />
        <Stat
          label="Konverze do mininávrhu"
          value={formatPercent(stats.mininavrhConversion)}
          hint={`${stats.mininavrhBought} z ${stats.done} proběhlých`}
        />
      </section>

      <form action={saveAcquisition} className="card mt-4">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-muted">
              <tr className="border-b border-line">
                <th className="px-3 py-3 font-medium">Kanál</th>
                <th className="px-3 py-3 text-right font-medium">Návštěv</th>
                <th className="px-3 py-3 text-right font-medium">Leadů</th>
                <th className="px-3 py-3 text-right font-medium">Návštěva → lead</th>
                <th className="px-3 py-3 text-right font-medium">Proběhlo</th>
                <th className="px-3 py-3 text-right font-medium">Lead → proběhlo</th>
                <th className="px-3 py-3 text-right font-medium">Tržby</th>
                <th className="px-3 py-3 text-right font-medium">Náklad (Kč)</th>
                <th className="px-3 py-3 text-right font-medium">CAC</th>
              </tr>
            </thead>
            <tbody>
              {channels.map((c) => (
                <tr key={c.channel} className="border-b border-line last:border-0">
                  <td className="px-3 py-2.5">
                    <a href={`/admin?kanal=${encodeURIComponent(c.channel)}`} className="font-medium hover:text-accent">
                      {c.channel}
                    </a>
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">{c.visits}</td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">{c.total}</td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">{formatPercent(c.visitConversion)}</td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">{c.done}</td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">{formatPercent(c.total ? c.done / c.total : null)}</td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">{formatPrice(c.revenue)}</td>
                  <td className="px-3 py-1.5 text-right">
                    <input
                      key={c.cost}
                      name={`cost:${c.channel}`}
                      inputMode="numeric"
                      defaultValue={c.cost || ""}
                      aria-label={`Náklad na kanál ${c.channel} v Kč`}
                      className="input w-24 px-2 py-1 text-right text-sm"
                    />
                  </td>
                  <td
                    className={`px-3 py-2.5 text-right font-medium whitespace-nowrap ${
                      c.underLimit == null ? "" : c.underLimit ? "text-green-700" : "text-red-700"
                    }`}
                  >
                    {c.cac == null ? "–" : formatPrice(c.cac)}
                    {c.underLimit != null && <span className="block text-xs">{c.underLimit ? "pod hranicí" : "nad hranicí"}</span>}
                  </td>
                </tr>
              ))}
              {channels.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-6 text-center text-muted">
                    Zatím žádné návštěvy ani poptávky.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-end gap-3 border-t border-line p-4">
          <div>
            <label htmlFor="cacLimit" className="label text-xs">
              Hranice CAC (Kč)
            </label>
            <input
              key={acquisition.cacLimit}
              id="cacLimit"
              name="cacLimit"
              inputMode="numeric"
              defaultValue={acquisition.cacLimit ?? ""}
              className="input w-32 py-2 text-sm"
            />
          </div>
          <button disabled={!acquisition.available} className="btn">
            Uložit náklady
          </button>
          <p className="flex-1 text-xs text-muted">
            {acquisition.available
              ? "CAC = náklad na kanál ÷ počet proběhlých. Návštěvy se počítají na úvodní stránce, jednou za návštěvu."
              : "Tabulky pro návštěvy a náklady na tomhle prostředí zatím nejsou (migrace proběhne při produkčním nasazení)."}
          </p>
        </div>
      </form>

      <form className="mt-10 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="stav" className="label">
            Stav
          </label>
          <select id="stav" name="stav" defaultValue={stav ?? ""} className="input py-2">
            <option value="">Všechny</option>
            {STATUS_IDS.map((s) => (
              <option key={s} value={s}>
                {STATUSES[s]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="kanal" className="label">
            Kanál
          </label>
          <select id="kanal" name="kanal" defaultValue={kanal ?? ""} className="input py-2">
            <option value="">Všechny</option>
            {stats.channels.map((c) => (
              <option key={c.channel}>{c.channel}</option>
            ))}
          </select>
        </div>
        <button className="btn">Filtrovat</button>
        {(stav || kanal) && (
          <a href="/admin" className="py-2 text-sm text-muted hover:text-ink">
            Zrušit filtr
          </a>
        )}
      </form>

      <p className="mt-4 text-sm text-muted">Zobrazeno {shown.length} poptávek</p>
      <ul className="mt-3 space-y-4">
        {shown.map((lead) => (
          <LeadCard key={lead.id} lead={lead} />
        ))}
      </ul>

      <section className="mt-12">
        <h2 className="font-serif text-2xl tracking-tight">Zpětná vazba</h2>
        <p className="mt-1 text-sm text-muted">Posledních 20 zpráv z tlačítka a z otázky po odeslání poptávky.</p>
        <ul className="mt-4 space-y-2">
          {recentFeedback.map((f) => (
            <li key={f.id} className="card p-4 text-sm">
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                <span className="font-medium text-ink">{FEEDBACK_KINDS[f.kind] ?? f.kind}</span>
                {f.rating && <span>{f.rating === "nahoru" ? "👍" : "👎"}</span>}
                <span>kanál: {f.channel ?? "–"}</span>
                {f.od && <span>od: {f.od}</span>}
                {f.who && <span>kdo: {f.who}</span>}
                <span>{f.createdAt.toLocaleString("cs-CZ", { timeZone: "Europe/Prague" })}</span>
              </div>
              {f.question && <p className="mt-1 text-xs text-muted">{f.question}</p>}
              {f.message && <p className="mt-1 whitespace-pre-line">{f.message}</p>}
            </li>
          ))}
          {recentFeedback.length === 0 && <li className="text-sm text-muted">Zatím žádná zpětná vazba.</li>}
        </ul>
      </section>

      <section className="mt-12 border-t border-line pt-8">
        <h2 className="font-serif text-2xl tracking-tight">Demo data</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Po ukázce nebo testování vrátí demo do výchozího stavu: smaže všechny poptávky (i nově přidané a upravené),
          nahraje znovu výchozí ukázkové poptávky s daty k dnešku a ověří demo účty všech rolí. Zpětná vazba zůstává.
        </p>
        <div className="mt-4">
          <RegenerateDemoButton />
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="card p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

async function LeadCard({ lead }: { lead: Lead }) {
  const photos = await Promise.all(lead.photoUrls.map(photoUrl));
  // Výběry mají `key`: po uložení se formulář resetuje a bez něj by ukázaly hodnotu z prvního vykreslení.
  const bought = lead.boughtMininavrh == null ? "" : lead.boughtMininavrh ? "ano" : "ne";

  return (
    <li className="card p-5" data-lead={lead.email}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-semibold">{lead.name}</h2>
          <p className="text-sm text-muted">
            {PRODUCTS[lead.product].name} · {lead.createdAt.toLocaleString("cs-CZ", { timeZone: "Europe/Prague" })}
          </p>
        </div>
        <div className="flex gap-2 text-xs">
          <span className="rounded-full bg-paper px-3 py-1 font-medium">kanál: {lead.channel}</span>
          <span className="rounded-full bg-ink px-3 py-1 font-medium text-white">{STATUSES[lead.status]}</span>
        </div>
      </div>

      <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        <Info label="E-mail" value={<a href={`mailto:${lead.email}`}>{lead.email}</a>} />
        <Info label="Telefon" value={<a href={`tel:${lead.phone}`}>{lead.phone}</a>} />
        <Info label="Prostor" value={lead.spaceType} />
        <Info label="Oblast" value={lead.locationArea} />
        <Info label="Termíny" value={lead.preferredTimes} />
        <Info label="Problém" value={lead.problemDescription} wide />
      </dl>

      {photos.length > 0 && (
        <div className="mt-4 flex gap-2">
          {photos.map((url) => (
            <a key={url} href={url} target="_blank" rel="noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element -- podepsané dočasné odkazy */}
              <img src={url} alt="Fotka od klienta" className="h-20 w-20 rounded-lg object-cover" />
            </a>
          ))}
        </div>
      )}

      <form action={updateLead} className="mt-5 grid gap-3 border-t border-line pt-4 sm:grid-cols-4">
        <input type="hidden" name="id" value={lead.id} />
        <div>
          <label className="label text-xs">Stav</label>
          <select key={lead.status} name="status" defaultValue={lead.status} className="input py-2 text-sm">
            {STATUS_IDS.map((s) => (
              <option key={s} value={s}>
                {STATUSES[s]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label text-xs">Spokojenost (1–10)</label>
          <input
            name="satisfaction"
            type="number"
            min={1}
            max={10}
            defaultValue={lead.satisfaction ?? ""}
            className="input py-2 text-sm"
          />
        </div>
        <div>
          <label className="label text-xs">Koupil mininávrh?</label>
          <select key={bought} name="boughtMininavrh" defaultValue={bought} className="input py-2 text-sm">
            <option value="">Nevyplněno</option>
            <option value="ano">Ano</option>
            <option value="ne">Ne</option>
          </select>
        </div>
        <div className="flex items-end">
          <button className="btn-primary w-full py-2.5">Uložit</button>
        </div>
        <div className="sm:col-span-4">
          <label className="label text-xs">Interní poznámka</label>
          <textarea name="notes" rows={2} defaultValue={lead.notes ?? ""} className="input text-sm" />
        </div>
        {lead.status === "probehlo" && (
          <div className="sm:col-span-4">
            <label className="label text-xs">{PREP_WISH_QUESTION}</label>
            <textarea
              name="prepWish"
              rows={2}
              defaultValue={lead.prepWish ?? ""}
              placeholder="Např. rozměry místnosti, fotky oken, rozpočet…"
              className="input text-sm"
            />
          </div>
        )}
      </form>
    </li>
  );
}

function Info({ label, value, wide }: { label: string; value: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="whitespace-pre-line">{value}</dd>
    </div>
  );
}
