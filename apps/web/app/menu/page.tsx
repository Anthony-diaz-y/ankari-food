import type { Metadata } from "next";
import { MenuExplorer } from "@/components/menu-explorer";
import { MenuHero } from "@/components/menu-hero";
import { OrderCta } from "@/components/order-cta";
import { getCategories, getOccasions, getProducts } from "@/lib/data";

export const metadata: Metadata = {
  title: "El menú",
  description:
    "Explora comidas, postres y arreglos por encargo en Ankari Food. Busca por antojo, filtra por categoría y pide por WhatsApp.",
};

export default async function MenuPage() {
  const [categories, occasions, products] = await Promise.all([
    getCategories(),
    getOccasions(),
    getProducts(),
  ]);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line/70">
        <div
          aria-hidden="true"
          className="glow-drift pointer-events-none absolute -right-44 -top-56 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle_at_center,oklch(0.86_0.075_72/0.55),transparent_66%)] blur-2xl"
        />

        <div className="wrap relative py-12 lg:py-16">
          <MenuHero categories={categories} />
        </div>
      </section>

      <MenuExplorer
        categories={categories}
        occasions={occasions}
        products={products}
      />
      <OrderCta />
    </>
  );
}
