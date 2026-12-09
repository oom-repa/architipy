/**
 * Demo přihlášení pro zájemce – jeden účet na každou roli, která se přihlašuje.
 * Přihlašovací jméno je `demo1`, `demo2`, … (číslo = role), heslo pro všechny `demo`.
 * Neon Auth chce e-mail a heslo aspoň 8 znaků, proto server (app/api/auth/[...path]/route.ts)
 * jméno přeloží na skrytý technický e-mail a skutečné heslo z env `DEMO_PASSWORD`.
 * Účty se zakládají samy (lib/demo-bootstrap.ts): při buildu a pojistkou při prvním přihlášení.
 *
 * V appce se přihlašuje jen architektka / provozovatel, proto je tu jediný účet `demo1`.
 * Klient (zákazník) se nepřihlašuje – jeho stranu jde projít bez účtu přes /objednat.
 */
export const DEMO_ACCOUNTS = [
  {
    login: "demo1",
    // Technický e-mail – uživatel ho nevidí ani nezadává. Ponechána původní adresa demo účtu,
    // ať se nemusí zakládat znovu a projde i webhookem dosud nasazené verze.
    email: "demo@architipy-demo.cz",
    name: "Demo architektka",
    role: "Architektka / provozovatel",
    description: "Administrace s ukázkovými poptávkami, kanály a tržbami.",
  },
] as const;

export type DemoAccount = (typeof DEMO_ACCOUNTS)[number];

/** Heslo, které zadává uživatel u všech demo účtů. */
export const DEMO_INPUT_PASSWORD = "demo";

/** Původní přihlášení `demo` / `demo` – alias pro provozovatele (poslední účet), na stránce se neukazuje. */
export const LEGACY_DEMO_LOGIN = "demo";

/** Demo účet podle přihlašovacího jména (`demo1`…, alias `demo`), jinak undefined. */
export function findDemoAccount(login: string): DemoAccount | undefined {
  const name = login.trim().toLowerCase();
  if (name === LEGACY_DEMO_LOGIN) return DEMO_ACCOUNTS[DEMO_ACCOUNTS.length - 1];
  return DEMO_ACCOUNTS.find((a) => a.login === name);
}

/** Je e-mail některý z demo účtů? */
export function isDemoEmail(email: string | null | undefined) {
  const address = (email ?? "").trim().toLowerCase();
  return DEMO_ACCOUNTS.some((a) => a.email === address);
}

/**
 * `demoN` / `demo` → technický e-mail demo účtu a `demoPassword` (+ účet).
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
