import { STATUSES, type Status } from "@/lib/products";

const STYLES: Record<Status, string> = {
  nova: "border border-accent bg-accent px-[7px] py-px font-semibold text-white",
  kontaktovano: "border border-ink bg-white px-[7px] py-px",
  domluveno: "border border-ink bg-ink px-[7px] py-px text-white",
  probehlo: "border border-line bg-line px-[7px] py-px",
  zruseno: "text-faint",
  no_show: "text-faint",
};

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`inline-block whitespace-nowrap ${STYLES[status]}`}>{STATUSES[status]}</span>;
}
