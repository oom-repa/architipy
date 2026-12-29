import type { Metadata } from "next";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { AdminHeading } from "@/components/admin-heading";
import { ChannelFilter } from "@/components/channel-filter";
import { RevealOnSelect } from "@/components/reveal-on-select";
import { StatusBadge } from "@/components/status-badge";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { PREP_WISH_QUESTION } from "@/lib/feedback-format";
import { inGroup, leadsUrl, newLeadsText, parseStatusGroup, shortDate, STATUS_GROUP_IDS, STATUS_GROUPS } from "@/lib/lead-filters";
import { formatPercent, summarize } from "@/lib/metrics";
import { formatPrice, PRODUCTS, STATUSES, STATUS_IDS } from "@/lib/products";
import { leads, type Lead } from "@/lib/schema";
import { photoUrl } from "@/lib/storage";
import { updateLead } from "./actions";

export const metadata: Metadata = { title: "Poptávky – Architipy" };

type Params = { stav?: string; kanal?: string; id?: string; obnoveno?: string };

export default async function LeadsPage({ searchParams }: { searchParams: Promise<Params> }) {
  await requireAdmin();
  const { stav, kanal, id, obnoveno } = await searchParams;
  const group = parseStatusGroup(stav);

  const all = await db().select().from(leads).orderBy(desc(leads.createdAt));
  const stats = summarize(all);

  const inChannel = kanal ? all.filter((l) => l.channel === kanal) : all;
  const shown = inChannel.filter((l) => inGroup(l.status, group));
  // Vybraná poptávka zůstane v detailu, i když po uložení nového stavu vypadne z filtru.
  const selected = all.find((l) => l.id === id) ?? shown[0];

  const channels = stats.channels.map((c) => c.channel);
  if (kanal && !channels.includes(kanal)) channels.push(kanal); // kanál z tabulky Kanály, zatím bez poptávek

  return (
    <>
      <AdminHeading title="Poptávky">
        <p className="font-mono text-sm">{newLeadsText(all.filter((l) => l.status === "nova").length)}</p>
      </AdminHeading>

      {obnoveno && (
        <p className="border border-accent p-4" role="status">
          Demo data jsou přegenerovaná – {obnoveno} výchozích poptávek s daty k dnešku a demo účty všech rolí.
        </p>
      )}

      <dl className="divide-y divide-line-strong border-y border-ink lg:grid lg:grid-cols-5 lg:divide-x lg:divide-y-0">
        <Stat label="Leadů celkem" value={String(stats.total)} />
        <Stat label="Tržby z proběhlých schůzek" value={formatPrice(stats.revenue)} />
        <Stat label={`Konverze · proběhlo ${stats.done} z ${stats.total}`} value={formatPercent(stats.conversion)} />
        <Stat
          label="Průměrná spokojenost"
          value={
            stats.avgSatisfaction == null
              ? "–"
              : `${stats.avgSatisfaction.toLocaleString("cs-CZ", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} / 10`
          }
        />
        <Stat
          label={`Do mininávrhu · ${stats.mininavrhBought} z ${stats.done} proběhlých`}
          value={formatPercent(stats.mininavrhConversion)}
        />
      </dl>

      <div className="flex flex-wrap items-start gap-10">
        <section aria-label="Seznam poptávek" className="flex min-w-0 flex-[1.5_1_560px] flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div role="group" aria-label="Filtr podle stavu" className="flex flex-wrap gap-2">
              {[undefined, ...STATUS_GROUP_IDS].map((g) => (
                <Link
                  key={g ?? "vse"}
                  href={leadsUrl({ stav: g, kanal })}
                  scroll={false}
                  aria-current={g === group ? "true" : undefined}
                  className={`btn px-3.5 ${g === group ? "bg-ink text-white" : "font-normal"}`}
                >
                  {g ? STATUS_GROUPS[g].label : "Všechny"} {inChannel.filter((l) => inGroup(l.status, g)).length}
                </Link>
              ))}
            </div>
            <ChannelFilter channels={channels} kanal={kanal} stav={group} />
          </div>

          <div className="overflow-x-auto border border-ink">
            <table className="data-table min-w-[600px] text-left text-sm">
              <thead>
                <tr>
                  <th scope="col" className="w-[29%] pl-4">
                    Klient
                  </th>
                  <th scope="col" className="w-[19%]">
                    Produkt
                  </th>
                  <th scope="col" className="w-[22%]">
                    Kanál
                  </th>
                  <th scope="col" className="w-[12%] text-right">
                    Přijato
                  </th>
                  <th scope="col" className="w-[18%] pr-4">
                    Stav
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map((lead) => (
                  <LeadRow
                    key={lead.id}
                    lead={lead}
                    href={leadsUrl({ stav: group, kanal, id: lead.id })}
                    selected={lead.id === selected?.id}
                  />
                ))}
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-muted">
                      Tomuhle filtru neodpovídá žádná poptávka.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {selected && (
          <div className="min-w-0 flex-[1_1_400px]">
            <RevealOnSelect selected={id} />
            {/* `key`: při přepnutí poptávky se musí založit nový formulář, jinak by v polích zůstaly hodnoty předchozí. */}
            <LeadDetail key={selected.id} lead={selected} />
          </div>
        )}
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 lg:flex-col-reverse lg:items-start lg:justify-end lg:gap-1 lg:px-5 lg:py-5 lg:first:pl-0 lg:last:pr-0">
      <dt className="text-muted">{label}</dt>
      <dd className="font-display text-[28px] leading-[1.1] font-medium tracking-[-0.03em] whitespace-nowrap xl:text-4xl">{value}</dd>
    </div>
  );
}

/** Řádek je klikací celý: odkaz ve jméně se přes `after` roztáhne na celý `tr`. */
function LeadRow({ lead, href, selected }: { lead: Lead; href: string; selected: boolean }) {
  const cell = `py-[13px] ${selected ? "bg-band" : ""}`;
  return (
    <tr className="relative">
      <th scope="row" className={`${cell} font-semibold ${selected ? "border-l-4 border-l-ink pl-3" : "pl-4"}`}>
        <Link
          href={href}
          scroll={false}
          aria-current={selected ? "true" : undefined}
          className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent"
        >
          {lead.name}
        </Link>
      </th>
      <td className={cell}>{PRODUCTS[lead.product].shortName}</td>
      <td className={`${cell} font-mono text-[13px] whitespace-nowrap`}>{lead.channel}</td>
      <td className={`${cell} text-right whitespace-nowrap`}>{shortDate(lead.createdAt)}</td>
      <td className={`${cell} pr-4`}>
        <StatusBadge status={lead.status} />
      </td>
    </tr>
  );
}

async function LeadDetail({ lead }: { lead: Lead }) {
  const photos = await Promise.all(lead.photoUrls.map(photoUrl));
  // Výběry mají `key`: po uložení se formulář resetuje a bez něj by ukázaly hodnotu z prvního vykreslení.
  const bought = lead.boughtMininavrh == null ? "" : lead.boughtMininavrh ? "ano" : "ne";

  return (
    <section aria-label="Detail poptávky" className="border border-ink" data-lead={lead.email}>
      <div className="flex flex-col gap-5 p-5 sm:px-7 sm:pt-7 sm:pb-6">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-[30px] leading-[1.1] font-medium tracking-[-0.02em] break-words">{lead.name}</h2>
            <p className="text-muted">
              {PRODUCTS[lead.product].name} · {lead.createdAt.toLocaleDateString("cs-CZ", { timeZone: "Europe/Prague" })} · kanál{" "}
              {lead.channel}
            </p>
          </div>
          <StatusBadge status={lead.status} />
        </div>
        <p className="text-lg leading-[1.45] break-words whitespace-pre-line">{lead.problemDescription}</p>
        <dl className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
          <Info label="E-mail" value={<ContactLink href={`mailto:${lead.email}`}>{lead.email}</ContactLink>} />
          <Info label="Telefon" value={<ContactLink href={`tel:${lead.phone.replace(/\s/g, "")}`}>{lead.phone}</ContactLink>} />
          <Info label="Prostor" value={`${lead.spaceType} · ${lead.locationArea}`} />
          <Info label="Termíny" value={lead.preferredTimes} />
        </dl>
        {photos.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {photos.map((url) => (
              <a key={url} href={url} target="_blank" rel="noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element -- podepsané dočasné odkazy */}
                <img src={url} alt="Fotka od klienta" className="h-20 w-20 border border-ink object-cover" />
              </a>
            ))}
          </div>
        )}
      </div>

      <form action={updateLead} className="flex flex-col gap-4 border-t border-ink bg-band p-5 sm:px-7 sm:pt-6 sm:pb-7">
        <input type="hidden" name="id" value={lead.id} />
        <div className="grid gap-3 sm:grid-cols-3 sm:items-end">
          <div>
            <label htmlFor="status" className="label text-[13px]">
              Stav
            </label>
            <select id="status" key={lead.status} name="status" defaultValue={lead.status} className="input px-2.5 text-[15px]">
              {STATUS_IDS.map((s) => (
                <option key={s} value={s}>
                  {STATUSES[s]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="satisfaction" className="label text-[13px]">
              Spokojenost 1–10
            </label>
            <input
              id="satisfaction"
              name="satisfaction"
              type="number"
              min={1}
              max={10}
              defaultValue={lead.satisfaction ?? ""}
              className="input px-2.5 text-[15px]"
            />
          </div>
          <div>
            <label htmlFor="boughtMininavrh" className="label text-[13px]">
              Koupil mininávrh?
            </label>
            <select
              id="boughtMininavrh"
              key={bought}
              name="boughtMininavrh"
              defaultValue={bought}
              className="input px-2.5 text-[15px]"
            >
              <option value="">Nevyplněno</option>
              <option value="ano">Ano</option>
              <option value="ne">Ne</option>
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="notes" className="label text-[13px]">
            Interní poznámka
          </label>
          <textarea id="notes" name="notes" rows={2} defaultValue={lead.notes ?? ""} className="input p-2.5 text-[15px]" />
        </div>
        {lead.status === "probehlo" && (
          <div>
            <label htmlFor="prepWish" className="label text-[13px]">
              {PREP_WISH_QUESTION}
            </label>
            <textarea
              id="prepWish"
              name="prepWish"
              rows={2}
              defaultValue={lead.prepWish ?? ""}
              placeholder="Např. rozměry místnosti, fotky oken, rozpočet…"
              className="input p-2.5 text-[15px]"
            />
          </div>
        )}
        <button className="btn-primary min-h-[52px]">Uložit</button>
      </form>
    </section>
  );
}

function ContactLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="underline hover:text-accent">
      {children}
    </a>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[13px] text-faint">{label}</dt>
      <dd className="break-words whitespace-pre-line">{value}</dd>
    </div>
  );
}
