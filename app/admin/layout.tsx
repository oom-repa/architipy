import Link from "next/link";
import { AdminTabs } from "@/components/admin-tabs";
import { Logo } from "@/components/icons";
import { SignOutButton } from "@/components/sign-out-button";
import { requireAdmin } from "@/lib/auth";
import { displayName } from "@/lib/demo-account";

/** Hlavička administrace se záložkami. Přístup hlídá i každá stránka zvlášť – layout se při přechodech nevykresluje znovu. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <div className="flex-1 text-[15px] leading-normal">
      <header className="border-b border-ink bg-white">
        <div className="container-page flex flex-wrap items-stretch justify-between gap-x-10 lg:min-h-[72px]">
          <div className="flex flex-wrap items-stretch gap-x-12">
            <div className="flex items-center py-2">
              <Logo />
            </div>
            <AdminTabs />
          </div>
          <div className="flex flex-wrap items-center gap-x-6 text-muted">
            <span>{displayName(user)}</span>
            <Link href="/o-demu" className="inline-flex min-h-11 items-center text-ink underline hover:text-accent">
              O tomto demu
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="container-page flex flex-col gap-8 pt-10 pb-24 md:gap-10 md:pt-14">{children}</main>
    </div>
  );
}
