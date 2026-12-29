import Link from "next/link";

/** Logo se značkou (čtvercový obrys s výřezem), odkaz na úvodní stránku. */
export function Logo() {
  return (
    <Link
      href="/"
      className="flex min-h-11 items-center gap-2.5 font-display text-[22px] font-semibold tracking-[-0.02em] hover:text-accent"
    >
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M1 21V1h20v20H9v-8" />
      </svg>
      Architipy
    </Link>
  );
}

export function ArrowIcon() {
  return (
    <svg aria-hidden="true" width="20" height="12" viewBox="0 0 20 12" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M0 6h18M13 1l5 5-5 5" />
    </svg>
  );
}

export function ThumbIcon({ rating }: { rating: "nahoru" | "dolu" }) {
  return (
    <svg
      role="img"
      aria-label={rating === "nahoru" ? "Palec nahoru" : "Palec dolů"}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      className={rating === "dolu" ? "rotate-180" : undefined}
    >
      <path d="M7 10v11H3V10zM7 10l4-8c1.7 0 3 1.3 3 3v4h5.5a2 2 0 0 1 2 2.4l-1.4 7A3 3 0 0 1 17.2 21H7" />
    </svg>
  );
}

export function MicIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M9 3h6v11H9zM5 11v3a7 7 0 0 0 14 0v-3M12 21v-3" />
    </svg>
  );
}
