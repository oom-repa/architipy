import type { Metadata } from "next";
import { PRODUCT_IDS, type ProductId } from "@/lib/products";
import { IntakeForm } from "./intake-form";

export const metadata: Metadata = { title: "Domluvit konzultaci – Architipy" };

export default async function OrderPage({ searchParams }: { searchParams: Promise<{ produkt?: string }> }) {
  const { produkt } = await searchParams;
  const product = PRODUCT_IDS.includes(produkt as ProductId) ? (produkt as ProductId) : "konzultace";

  return (
    <div className="mx-auto max-w-2xl px-5 py-12 sm:py-16">
      <h1 className="title">Domluvit konzultaci</h1>
      <p className="mt-5 text-muted">
        Napište nám, s čím potřebujete pomoct. Architektka se vám ozve a domluvíte termín i místo schůzky.
      </p>
      <IntakeForm defaultProduct={product} />
    </div>
  );
}
