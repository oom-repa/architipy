/**
 * Demo přihlášení pro zájemce – jeden personalizovaný účet na každou roli, která se přihlašuje.
 * Přihlašovací jméno je role + křestní jméno (malá písmena bez diakritiky, tečka), heslo pro všechny `demo`.
 * Neon Auth chce e-mail a heslo aspoň 8 znaků, proto server (app/api/auth/[...path]/route.ts)
 * jméno přeloží na skrytý technický e-mail a skutečné heslo z env `DEMO_PASSWORD`.
 * Účty se zakládají samy (lib/demo-bootstrap.ts): při buildu a pojistkou při prvním přihlášení.
 *
 * V appce se přihlašuje jen architektka (zároveň provozovatelka), proto je tu jediný účet `architektka.marie`.
 * Klient (zákazník) se nepřihlašuje – jeho stranu jde projít bez účtu přes /objednat.
 */
export const DEMO_ACCOUNTS = [
  {
    login: "architektka.marie",
    // Skryté aliasy: `provozovatel` a původní `demo1` (na stránce se neukazují).
    aliases: ["provozovatel", "demo1"],
    // Technický e-mail – uživatel ho nevidí ani nezadává. Ponechána původní adresa demo účtu,
    // ať se nemusí zakládat znovu a projde i webhookem dosud nasazené verze.
    email: "demo@architipy-demo.cz",
    // Zobrazované jméno v appce (displayName); u nově zakládaného účtu i jméno v Neon Auth.
    name: "Ing. arch. Marie Návrhová",
    // Tlačítko „Vyzkoušet jako …“ a popisek na přihlašovací stránce.
    label: "Architektka Marie",
    role: "Architektka / provozovatel",
    description: "Ing. arch. Marie Návrhová provozuje službu – administrace s poptávkami jejích klientů, kanály a tržbami.",
  },
] as const;

export type DemoAccount = (typeof DEMO_ACCOUNTS)[number];

/** Heslo, které zadává uživatel u všech demo účtů. */
export const DEMO_INPUT_PASSWORD = "demo";

/** Původní přihlášení `demo` / `demo` – alias pro provozovatele (poslední účet), na stránce se neukazuje. */
export const LEGACY_DEMO_LOGIN = "demo";

/** Demo účet podle přihlašovacího jména (např. `architektka.marie`, skryté aliasy `provozovatel`, `demo1`, `demo`), jinak undefined. */
export function findDemoAccount(login: string): DemoAccount | undefined {
  const name = login.trim().toLowerCase();
  if (name === LEGACY_DEMO_LOGIN) return DEMO_ACCOUNTS[DEMO_ACCOUNTS.length - 1];
  return DEMO_ACCOUNTS.find((a) => a.login === name || (a.aliases as readonly string[]).includes(name));
}

/** Demo účet podle technického e-mailu, jinak undefined. */
export function demoAccountByEmail(email: string | null | undefined): DemoAccount | undefined {
  const address = (email ?? "").trim().toLowerCase();
  return DEMO_ACCOUNTS.find((a) => a.email === address);
}

/** Jméno přihlášeného uživatele pro appku: u demo účtu jeho personalizované jméno (technický e-mail se neukazuje). */
export function displayName(user: { email?: string | null; name?: string | null }): string {
  return demoAccountByEmail(user.email)?.name ?? (user.name?.trim() || user.email || "");
}

/** Je e-mail některý z demo účtů? */
export function isDemoEmail(email: string | null | undefined) {
  return demoAccountByEmail(email) !== undefined;
}

/**
 * Přihlašovací jméno demo účtu (i skrytý alias) → technický e-mail demo účtu a `demoPassword` (+ účet).
 * Bez `demoPassword`, s jiným heslem nebo pro jiné jméno beze změny.
 */
export function resolveDemoLogin(
  email: string,
  password: string,
  demoPassword: string | undefined,
): { email: string; password: string; account?: DemoAccount } {
  const account = findDemoAccount(email);
  if (demoPassword && account && password === DEMO_INPUT_PASSWORD) {
    return { email: account.email, password: demoPassword, account };
  }
  return { email, password };
}
