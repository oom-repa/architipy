/**
 * Demo přihlášení pro zájemce – jeden účet na každou roli, která se přihlašuje.
 * Neon Auth chce e-mail a heslo aspoň 8 znaků, proto server (app/api/auth/[...path]/route.ts)
 * dvojici jméno / jméno přeloží na skutečný demo účet s fiktivními daty. Heslo demo účtů
 * je jen v env `DEMO_PASSWORD`, v kódu není.
 *
 * Klient (zákazník) se nepřihlašuje – jeho stranu jde projít bez účtu přes /objednat.
 */
export const DEMO_ACCOUNTS = [
  {
    login: "demo",
    email: "demo@architipy-demo.cz",
    role: "Architektka / provozovatel",
    description: "Administrace s ukázkovými poptávkami, kanály a tržbami.",
  },
] as const;

export const DEMO_LOGIN = DEMO_ACCOUNTS[0].login;
export const DEMO_EMAIL = DEMO_ACCOUNTS[0].email;

/** Je e-mail některý z demo účtů? */
export function isDemoEmail(email: string | null | undefined) {
  const address = (email ?? "").trim().toLowerCase();
  return DEMO_ACCOUNTS.some((a) => a.email === address);
}

/** `<login>` / `<login>` → e-mail demo účtu a `demoPassword`; bez `demoPassword` nebo jinak beze změny. */
export function resolveDemoLogin(email: string, password: string, demoPassword: string | undefined) {
  const login = email.trim().toLowerCase();
  const account = DEMO_ACCOUNTS.find((a) => a.login === login);
  if (demoPassword && account && password === account.login) {
    return { email: account.email, password: demoPassword };
  }
  return { email, password };
}
