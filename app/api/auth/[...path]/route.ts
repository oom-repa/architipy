import { isEmailAllowed } from "@/lib/allowed-emails";
import { auth } from "@/lib/auth";
import { resolveDemoLogin } from "@/lib/demo-account";
import { demoOrigins, ensureDemoAccounts } from "@/lib/demo-bootstrap";

type Context = { params: Promise<{ path: string[] }> };

export function GET(request: Request, context: Context) {
  return auth().handler().GET(request, context);
}

function requestOrigin(request: Request) {
  return request.headers.get("origin") || new URL(request.url).origin;
}

export async function POST(request: Request, context: Context) {
  // Registrace jen pro e-maily z env ALLOWED_EMAILS; přihlášení existujících účtů beze změny.
  const { path } = await context.params;
  if (path.join("/").endsWith("sign-up/email")) {
    const body = await request.clone().json().catch(() => ({}));
    if (!isEmailAllowed(String(body.email ?? ""), process.env.ALLOWED_EMAILS)) {
      return Response.json({ message: "Registrace je jen pro pozvané" }, { status: 403 });
    }
  }
  // Přihlášení demo účtu (např. „architektka.marie“ / „demo“, i skryté aliasy) přeložíme na technický e-mail
  // demo účtu; jeho heslo je jen v env DEMO_PASSWORD.
  if (path.join("/").endsWith("sign-in/email")) {
    const body = await request.clone().json().catch(() => ({}));
    const login = resolveDemoLogin(String(body.email ?? ""), String(body.password ?? ""), process.env.DEMO_PASSWORD);
    if (login.account) {
      const send = () => {
        const headers = new Headers(request.headers);
        headers.delete("content-length");
        const demoBody = JSON.stringify({ ...body, email: login.email, password: login.password });
        return auth().handler().POST(new Request(request.url, { method: "POST", headers, body: demoBody }), context);
      };
      const response = await send();
      if (response.ok) return response;
      // Pojistka: účet ještě neexistuje (build ho nezaložil) → založit a zkusit znovu.
      const results = await ensureDemoAccounts({
        baseUrl: process.env.NEON_AUTH_BASE_URL,
        password: process.env.DEMO_PASSWORD,
        databaseUrl: process.env.DATABASE_URL,
        origins: demoOrigins(process.env, requestOrigin(request)),
        accounts: [login.account],
        log: (message) => console.warn(message),
      });
      if (Object.values(results).some((r) => r !== "failed")) return send();
      return response;
    }
  }
  return auth().handler().POST(request, context);
}
