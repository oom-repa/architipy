// Nabídka, stavy a kanály na jednom místě – texty i ceny se mění jen tady.

export const PRODUCTS = {
  konzultace: {
    name: "Rychlá konzultace",
    shortName: "Konzultace",
    price: 2500,
    tagline: "Osobní schůzka nad konkrétním problémem bydlení.",
    description:
      "Architektka přijede na místo, projde s vámi prostor a rovnou nakreslí několik skic. Řešení doladíte spolu, živě a bez dlouhého čekání.",
    points: ["Schůzka přímo u vás", "Několik skic na místě", "Okamžitá zpětná vazba"],
  },
  mininavrh: {
    name: "Mininávrh",
    shortName: "Mininávrh",
    price: 8500,
    tagline: "Jednoduché řešení dispozice nebo části bytu.",
    description:
      "Pro chvíle, kdy nestačí pár skic. Architektka navrhne uspořádání místnosti nebo části bytu tak, abyste podle něj mohli rovnou začít.",
    points: ["Řešení dispozice", "Rozmístění nábytku", "Podklad pro řemeslníky"],
  },
} as const;

export type ProductId = keyof typeof PRODUCTS;
export const PRODUCT_IDS = Object.keys(PRODUCTS) as ProductId[];

export const STATUSES = {
  nova: "Nová",
  kontaktovano: "Kontaktováno",
  domluveno: "Domluveno",
  probehlo: "Proběhlo",
  zruseno: "Zrušeno",
  no_show: "Nedostavil se",
} as const;

export type Status = keyof typeof STATUSES;
export const STATUS_IDS = Object.keys(STATUSES) as Status[];

export const SPACE_TYPES = ["Byt", "Rodinný dům", "Jedna místnost", "Kancelář", "Jiné"];

export const CHANNEL_COOKIE = "architipy_channel";

export function formatPrice(czk: number) {
  return `${czk.toLocaleString("cs-CZ")} Kč`;
}

/** Kanál z URL: `ref`, jinak `utm_source`, jinak `utm_campaign`; null, když nic. */
export function channelFromParams(params: URLSearchParams): string | null {
  for (const key of ["ref", "utm_source", "utm_campaign"]) {
    const value = params.get(key)?.trim().toLowerCase().slice(0, 64);
    if (value) return value;
  }
  return null;
}
