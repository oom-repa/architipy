// Filtry a popisky seznamu poptávek v administraci – čisté funkce, stav drží query parametry.
import type { Status } from "./products.ts";

/** Skupiny stavů pro tlačítka filtru (`?stav=`). */
export const STATUS_GROUPS = {
  nove: { label: "Nové", statuses: ["nova"] },
  rozjednane: { label: "Rozjednané", statuses: ["kontaktovano", "domluveno"] },
  probehle: { label: "Proběhlé", statuses: ["probehlo"] },
  zrusene: { label: "Zrušené", statuses: ["zruseno", "no_show"] },
} as const satisfies Record<string, { label: string; statuses: readonly Status[] }>;

export type StatusGroup = keyof typeof STATUS_GROUPS;
export const STATUS_GROUP_IDS = Object.keys(STATUS_GROUPS) as StatusGroup[];

export function parseStatusGroup(value: string | undefined): StatusGroup | undefined {
  return STATUS_GROUP_IDS.find((id) => id === value);
}

export function inGroup(status: Status, group: StatusGroup | undefined) {
  return !group || (STATUS_GROUPS[group].statuses as readonly Status[]).includes(status);
}

/** Adresa seznamu poptávek s danými filtry a vybranou poptávkou; prázdné parametry vynechá. */
export function leadsUrl(params: { stav?: string; kanal?: string; id?: string }) {
  const query = new URLSearchParams(Object.entries(params).filter((entry): entry is [string, string] => Boolean(entry[1])));
  return query.size ? `/admin?${query}` : "/admin";
}

/** „2 nové čekají na odpověď“ se správným skloňováním. */
export function newLeadsText(count: number) {
  if (count === 0) return "Žádná nová nečeká na odpověď";
  if (count === 1) return "1 nová čeká na odpověď";
  return count < 5 ? `${count} nové čekají na odpověď` : `${count} nových čeká na odpověď`;
}

const TIME_ZONE = "Europe/Prague";

/** Den přijetí do tabulky: „dnes“, „28. 12.“, z jiného roku i s rokem. */
export function shortDate(date: Date, now: Date = new Date()) {
  const full = (d: Date) => d.toLocaleDateString("cs-CZ", { timeZone: TIME_ZONE });
  const year = (d: Date) => d.toLocaleDateString("en", { timeZone: TIME_ZONE, year: "numeric" });
  if (full(date) === full(now)) return "dnes";
  return year(date) === year(now)
    ? date.toLocaleDateString("cs-CZ", { timeZone: TIME_ZONE, day: "numeric", month: "numeric" })
    : full(date);
}
