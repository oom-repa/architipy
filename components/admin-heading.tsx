/** Nadpis pohledu administrace s větou nebo počtem vpravo. */
export function AdminHeading({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
      <h1 className="title">{title}</h1>
      <div className="max-w-[520px] text-muted">{children}</div>
    </div>
  );
}
