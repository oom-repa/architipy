import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeading } from "@/components/admin-heading";
import { withAcquisition } from "@/lib/acquisition";
import { loadAcquisition } from "@/lib/acquisition-db";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { leadsUrl } from "@/lib/lead-filters";
import { formatPercent, summarize } from "@/lib/metrics";
import { formatPrice } from "@/lib/products";
import { leads } from "@/lib/schema";
import { saveAcquisition } from "../actions";

export const metadata: Metadata = { title: "Kanály – Architipy" };

const COLUMNS = ["Návštěv", "Leadů", "Návštěva → lead", "Proběhlo", "Lead → proběhlo", "Tržby", "Náklad (Kč)", "CAC"];

export default async function ChannelsPage() {
  await requireAdmin();
  const [all, acquisition] = await Promise.all([db().select().from(leads), loadAcquisition()]);
  const channels = withAcquisition(summarize(all).channels, acquisition, { total: 0, done: 0, revenue: 0 });

  return (
    <>
      <AdminHeading title="Kanály">
        <p>CAC = náklad na kanál ÷ počet proběhlých. Návštěvy se počítají na úvodní stránce, jednou za návštěvu.</p>
      </AdminHeading>

      <form action={saveAcquisition} className="border border-ink">
        <div className="overflow-x-auto">
          <table className="data-table min-w-[940px] text-right">
            <thead>
              <tr>
                <th scope="col" className="w-[16%] pl-3.5 text-left">
                  Kanál
                </th>
                {COLUMNS.map((column) => (
                  <th key={column} scope="col" className="last:pr-3.5">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="whitespace-nowrap">
              {channels.map((c) => (
                <tr key={c.channel}>
                  <th scope="row" className="py-1.5 pl-3.5 text-left font-medium">
                    <Link
                      href={leadsUrl({ kanal: c.channel })}
                      className="inline-flex min-h-11 items-center font-mono text-sm underline hover:text-accent"
                    >
                      {c.channel}
                    </Link>
                  </th>
                  <td>{c.visits}</td>
                  <td>{c.total}</td>
                  <td>{formatPercent(c.visitConversion)}</td>
                  <td>{c.done}</td>
                  <td>{formatPercent(c.total ? c.done / c.total : null)}</td>
                  <td>{formatPrice(c.revenue)}</td>
                  <td>
                    <input
                      key={c.cost}
                      name={`cost:${c.channel}`}
                      inputMode="numeric"
                      defaultValue={c.cost || ""}
                      aria-label={`Náklad na kanál ${c.channel} v Kč`}
                      className="input w-24 px-2.5 text-right text-[15px]"
                    />
                  </td>
                  <td className={`pr-3.5 ${c.underLimit == null ? "" : `font-semibold ${c.underLimit ? "text-ok" : "text-accent"}`}`}>
                    {c.cac == null ? "–" : formatPrice(c.cac)}
                    {c.underLimit != null && (
                      <span className="block text-xs font-medium">{c.underLimit ? "pod hranicí" : "nad hranicí"}</span>
                    )}
                  </td>
                </tr>
              ))}
              {channels.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-6 text-center text-muted">
                    Zatím žádné návštěvy ani poptávky.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-t border-ink bg-band p-5 sm:px-6">
          <div>
            <label htmlFor="cacLimit" className="label text-[13px]">
              Hranice CAC (Kč)
            </label>
            <input
              key={acquisition.cacLimit}
              id="cacLimit"
              name="cacLimit"
              inputMode="numeric"
              defaultValue={acquisition.cacLimit ?? ""}
              className="input min-h-12 w-[140px] text-[15px]"
            />
          </div>
          {!acquisition.available && (
            <p className="min-w-0 flex-[1_1_300px] text-muted">
              Tabulky pro návštěvy a náklady na tomhle prostředí zatím nejsou (migrace proběhne při produkčním nasazení).
            </p>
          )}
          <button disabled={!acquisition.available} className="btn-primary min-h-[52px] px-7">
            Uložit náklady
          </button>
        </div>
      </form>
    </>
  );
}
