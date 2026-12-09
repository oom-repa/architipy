import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { FeedbackWidget } from "@/components/feedback-widget";
import "./globals.css";

export const metadata: Metadata = {
  title: "Architipy – rychlá rada od architektky",
  description: "Osobní konzultace s architektkou za pár tisíc. Rozmístění nábytku, úprava dispozice, drobná rekonstrukce.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs">
      <body className="flex min-h-screen flex-col">
        <header className="border-b border-line bg-paper/90 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
            <Link href="/" className="font-serif text-xl tracking-tight">
              Architipy
            </Link>
            <Link href="/objednat" className="text-sm font-medium hover:text-accent">
              Domluvit konzultaci
            </Link>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-5xl flex-wrap justify-between gap-2 px-5 py-6 text-sm text-muted">
            <span>© {new Date().getFullYear()} Architipy</span>
            <span>Rychlá a dostupná rada od architektky</span>
          </div>
        </footer>
        <FeedbackWidget />
      </body>
    </html>
  );
}
