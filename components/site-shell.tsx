"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./icons";

const NAV_LINK = "inline-flex min-h-11 items-center hover:text-accent";

/** Hlavička a patička veřejného webu; administrace má vlastní hlavičku (app/admin/layout.tsx). */
export function SiteShell({ children, footer }: { children: React.ReactNode; footer: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return children;

  return (
    <>
      <header className="border-b border-ink bg-white">
        <div className="container-page flex min-h-[72px] flex-wrap items-center justify-between gap-x-8 gap-y-1 py-3">
          <Logo />
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px] font-medium sm:gap-x-7">
            {pathname === "/" && (
              <>
                <a href="#postup" className={NAV_LINK}>
                  Jak to probíhá
                </a>
                <a href="#nabidka" className={NAV_LINK}>
                  Ceník
                </a>
              </>
            )}
            {/* Demo přihlášení (tlačítka „Vyzkoušet jako …“) – z úvodní stránky do administrace dvěma kliky. */}
            <Link href="/prihlaseni" className={`${NAV_LINK} text-faint`}>
              Vyzkoušet demo
            </Link>
            <Link href="/objednat" className="btn-primary min-h-11 px-5 font-medium">
              Domluvit konzultaci
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      {footer}
    </>
  );
}
