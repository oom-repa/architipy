import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { AdminHeading } from "@/components/admin-heading";
import { ThumbIcon } from "@/components/icons";
import { RegenerateDemoButton } from "@/components/regenerate-demo-button";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { FEEDBACK_KINDS } from "@/lib/feedback-format";
import { feedback, type Feedback } from "@/lib/schema";

export const metadata: Metadata = { title: "Zpětná vazba – Architipy" };

export default async function FeedbackPage() {
  await requireAdmin();
  const recent = await db().select().from(feedback).orderBy(desc(feedback.createdAt)).limit(20);

  return (
    <>
      <AdminHeading title="Zpětná vazba">
        <p>Posledních 20 zpráv z tlačítka a z otázky po odeslání poptávky.</p>
      </AdminHeading>

      <ul className="divide-y divide-ink border-y border-ink">
        {recent.map((f) => (
          <FeedbackRow key={f.id} item={f} />
        ))}
        {recent.length === 0 && <li className="py-5 text-muted">Zatím žádná zpětná vazba.</li>}
      </ul>

      <section className="flex flex-wrap items-center justify-between gap-x-12 gap-y-5 border border-ink bg-band p-5 sm:p-7">
        <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-1.5">
          <h2 className="subtitle">Demo data</h2>
          <p className="text-muted">
            Po ukázce nebo testování vrátí demo do výchozího stavu: smaže všechny poptávky (i nově přidané a upravené), nahraje
            znovu výchozí ukázkové poptávky s daty k dnešku a ověří demo účty všech rolí. Zpětná vazba zůstává.
          </p>
        </div>
        <RegenerateDemoButton />
      </section>
    </>
  );
}

const KIND_STYLES: Partial<Record<Feedback["kind"], string>> = {
  chyba: "border-accent bg-accent font-semibold text-white",
  napad: "border-ink bg-ink text-white",
};

function FeedbackRow({ item: f }: { item: Feedback }) {
  const meta = [
    f.createdAt.toLocaleString("cs-CZ", { timeZone: "Europe/Prague", dateStyle: "medium", timeStyle: "short" }),
    f.channel && `kanál ${f.channel}`,
    f.od && `od: ${f.od}`,
    f.who && `kdo: ${f.who}`,
  ].filter(Boolean);
  return (
    <li className="flex flex-col gap-x-8 gap-y-2 py-5 sm:flex-row">
      <div className="flex shrink-0 flex-col items-start gap-1.5 sm:w-[200px]">
        <span className={`inline-flex items-center gap-2 border px-[7px] py-px ${KIND_STYLES[f.kind] ?? "border-ink"}`}>
          {FEEDBACK_KINDS[f.kind] ?? f.kind}
          {f.rating && <ThumbIcon rating={f.rating} />}
        </span>
        <span className="max-w-full text-[13px] break-words text-faint">{meta.join(" · ")}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {f.question && <p className="text-[13px] text-faint">{f.question}</p>}
        {f.message && <p className="text-[17px] break-words whitespace-pre-line">{f.message}</p>}
      </div>
    </li>
  );
}
