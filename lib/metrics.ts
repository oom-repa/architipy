// Souhrn pro administraci – čistá funkce nad seznamem leadů.

type LeadForMetrics = {
  channel: string;
  status: string;
  satisfaction: number | null;
  boughtMininavrh: boolean | null;
};

export type ChannelRow = { channel: string; total: number; done: number };

export function summarize(leads: LeadForMetrics[]) {
  const total = leads.length;
  const done = leads.filter((l) => l.status === "probehlo");
  const rated = leads.filter((l) => l.satisfaction != null);
  const bought = done.filter((l) => l.boughtMininavrh === true).length;

  const byChannel = new Map<string, ChannelRow>();
  for (const l of leads) {
    const row = byChannel.get(l.channel) ?? { channel: l.channel, total: 0, done: 0 };
    row.total++;
    if (l.status === "probehlo") row.done++;
    byChannel.set(l.channel, row);
  }

  return {
    total,
    done: done.length,
    conversion: ratio(done.length, total),
    avgSatisfaction: rated.length ? rated.reduce((s, l) => s + l.satisfaction!, 0) / rated.length : null,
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
  return value == null ? "–" : `${Math.round(value * 100)} %`;
}
