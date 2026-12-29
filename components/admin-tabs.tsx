"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin", label: "Poptávky" },
  { href: "/admin/kanaly", label: "Kanály" },
  { href: "/admin/zpetna-vazba", label: "Zpětná vazba" },
];

export function AdminTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Administrace" className="flex items-stretch gap-8 font-medium">
      {TABS.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-12 items-center hover:text-accent ${active ? "shadow-[inset_0_-3px_0_var(--color-ink)]" : "text-faint"}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
