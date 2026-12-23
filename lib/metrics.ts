// Souhrn pro administraci – čistá funkce nad seznamem leadů.
import { PRODUCTS } from "./products.ts";

type LeadForMetrics = {
  product: keyof typeof PRODUCTS;
  channel: string;
  status: string;
  satisfaction: number | null;
  boughtMininavrh: boolean | null;
};

export type ChannelRow = { channel: string; total: number; done: number; revenue: number };

/**
 * Tržba z poptávky: cena objednaného produktu, když schůzka proběhla
 * (platí se vždy předem), plus mininávrh, pokud ho klient po konzultaci koupil.
 */
export function leadRevenue(lead: LeadForMetrics) {
  if (lead.status !== "probehlo") return 0;
  const upsell = lead.product === "konzultace" && lead.boughtMininavrh === true ? PRODUCTS.mininavrh.price : 0;
  return PRODUCTS[lead.product].price + upsell;
}

export function summarize(leads: LeadForMetrics[]) {
  const total = leads.length;
  const done = leads.filter((l) => l.status === "probehlo");
  const rated = leads.filter((l) => l.satisfaction != null);
  const bought = done.filter((l) => l.boughtMininavrh === true).length;

  const byChannel = new Map<string, ChannelRow>();
  for (const l of leads) {
    const row = byChannel.get(l.channel) ?? { channel: l.channel, total: 0, done: 0, revenue: 0 };
    row.total++;
    row.revenue += leadRevenue(l);
    if (l.status === "probehlo") row.done++;
    byChannel.set(l.channel, row);
  }

  return {
    total,
    done: done.length,
    conversion: ratio(done.length, total),
    avgSatisfaction: rated.length ? rated.reduce((s, l) => s + l.satisfaction!, 0) / rated.length : null,
    revenue: leads.reduce((s, l) => s + leadRevenue(l), 0),
    mininavrhBought: bought,
    // Kolik z proběhlých konzultací pokračovalo mininávrhem.
    mininavrhConversion: ratio(bought, done.length),
    channels: [...byChannel.values()].sort((a, b) => b.total - a.total),
  };
}

function ratio(part: number, whole: number) {
  return whole ? part / whole : null;
}

export function formatPercent(value: number | null) {
  if (value == null) return "–";
  const percent = value * 100;
  // Malé konverze (z návštěv) s desetinou, ať 0,5 % není „0 %“.
  return `${percent > 0 && percent < 10 ? percent.toLocaleString("cs-CZ", { maximumFractionDigits: 1 }) : Math.round(percent)} %`;
}
