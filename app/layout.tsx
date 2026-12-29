import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono, Inter } from "next/font/google";
import Link from "next/link";
import { FeedbackWidget } from "@/components/feedback-widget";
import { SiteShell } from "@/components/site-shell";
import { nbsp } from "@/lib/typography";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin", "latin-ext"], variable: "--font-archivo" });
const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin", "latin-ext"], weight: ["400", "500"], variable: "--font-plex-mono" });

export const metadata: Metadata = {
  title: "Architipy – rychlá rada od architektky",
  description: "Osobní konzultace s architektkou za pár tisíc. Rozmístění nábytku, úprava dispozice, drobná rekonstrukce.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs" className={`${archivo.variable} ${inter.variable} ${plexMono.variable}`}>
      <body className="flex min-h-screen flex-col">
        <SiteShell footer={<Footer />}>{children}</SiteShell>
        <FeedbackWidget />
      </body>
    </html>
  );
}

function Footer() {
  // pb-20: plovoucí tlačítko „Zpětná vazba“ nesmí na konci stránky zakrýt odkazy.
  return (
    <footer className="border-t border-ink">
      <div className="container-page flex flex-wrap items-center justify-between gap-x-8 gap-y-2 pt-7 pb-20 text-[15px] text-muted">
        <span>© {new Date().getFullYear()} Architipy</span>
        <span>{nbsp("Rychlá a dostupná rada od architektky")}</span>
        <span className="flex gap-6">
          <Link href="/prihlaseni" className="inline-flex min-h-11 items-center text-ink underline hover:text-accent">
            Vyzkoušet demo
          </Link>
          <Link href="/o-demu" className="inline-flex min-h-11 items-center text-ink underline hover:text-accent">
            O tomto demu
          </Link>
        </span>
      </div>
    </footer>
  );
}
