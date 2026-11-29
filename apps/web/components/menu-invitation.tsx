import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/lib/catalog";
import { orderLink } from "@/lib/site";
import { ArrowUpRight } from "./icons";
import { Reveal } from "./reveal";

type MenuInvitationProps = {
  categories: Category[];
  productCount: number;
};

export function MenuInvitation({
  categories,
  productCount,
}: MenuInvitationProps) {
  return (
    <section className="border-t border-line/70" id="menu">
      <div className="wrap py-20 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow flex items-center gap-3 text-clay-deep">
              <span aria-hidden="true" className="h-px w-8 bg-clay/60" />
              El menú
            </p>
            <h2 className="mt-5 max-w-[18ch] text-balance font-display text-[clamp(2.2rem,4vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.03em]">
              Tres formas de sentarse a la mesa.
            </h2>
          </Reveal>

          <Reveal
            className="max-w-[42ch] lg:col-span-4 lg:col-start-9"
            delay={90}
          >
            <p className="text-pretty text-sm leading-[1.75] text-cacao-3">
              Comidas para compartir, postres que se recuerdan y arreglos para
              regalar. Entra al menú completo para buscar por antojo y filtrar
              por categoría.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3 lg:mt-16 lg:gap-6">
          {categories.map((category, index) => (
            <Reveal delay={index * 90} key={category.id}>
              <Link
                className="group relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-[1.75rem] bg-cream-2 p-6 text-cream transition-transform duration-300 ease-out hover:-translate-y-1 md:aspect-[3/4]"
                href={`/menu#${category.id}`}
              >
                <Image
                  alt={`${category.name}: ${category.description}`}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                  fill
                  sizes="(min-width: 768px) 33vw, 92vw"
                  src={category.image}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-cacao/90 via-cacao/30 to-cacao/5"
                />

                <span className="chip absolute left-5 top-5 bg-cream/90 text-cacao">
                  0{index + 1}
                </span>

                <div className="relative">
                  <h3 className="font-display text-[clamp(1.8rem,2.4vw,2.4rem)] leading-tight">
                    {category.name}
                  </h3>
                  <p className="mt-1 max-w-[26ch] text-sm leading-relaxed text-cream/80">
                    {category.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-cream">
                    Ver opciones
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        <Reveal
          className="mt-10 flex flex-col items-start justify-between gap-5 border-t border-line pt-8 sm:flex-row sm:items-center"
          delay={120}
        >
          <div>
            <p className="font-display text-xl">
              {productCount} piezas disponibles
            </p>
            <p className="mt-1 text-sm text-cacao-3">
              Busca, filtra y arma tu pedido en un solo lugar.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link className="btn btn-primary w-full sm:w-auto" href="/menu">
              Ver el menú completo
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <a
              className="btn btn-outline w-full sm:w-auto"
              href={orderLink}
              rel="noreferrer"
              target="_blank"
            >
              Pedir por WhatsApp
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
