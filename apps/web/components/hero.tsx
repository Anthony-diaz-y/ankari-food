import Image from "next/image";
import Link from "next/link";
import { formatPrice, type Product } from "@/lib/catalog";
import { orderLink, site } from "@/lib/site";
import { ArrowUpRight, SparkIcon, WhatsappIcon } from "./icons";

const proof = [
  "Hecho por encargo",
  "Ingredientes de temporada",
  "Entrega local",
];

type HeroProps = {
  featured?: Product;
};

export function Hero({ featured }: HeroProps) {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="glow-drift pointer-events-none absolute -right-48 -top-56 h-[38rem] w-[38rem] rounded-full bg-[radial-gradient(circle_at_center,oklch(0.86_0.075_72/0.6),transparent_66%)] blur-2xl"
      />

      <div className="wrap relative grid items-center gap-16 pb-20 pt-12 lg:grid-cols-12 lg:gap-10 lg:pb-28 lg:pt-20">
        <div className="lg:col-span-6">
          <p
            className="eyebrow rise flex items-center gap-3 text-clay-deep"
            style={{ animationDelay: "40ms" }}
          >
            <span aria-hidden="true" className="h-px w-8 bg-clay/60" />
            {site.tagline}
          </p>

          <h1
            className="rise mt-6 max-w-[12ch] text-balance font-display text-[clamp(2.9rem,6.4vw,5.4rem)] font-medium leading-[0.98] tracking-[-0.035em]"
            style={{ animationDelay: "120ms" }}
          >
            Cocina honesta, postres con <em className="text-clay">memoria</em>.
          </h1>

          <p
            className="rise mt-7 max-w-[46ch] text-pretty text-base leading-[1.75] text-cacao-2 sm:text-[1.0625rem]"
            style={{ animationDelay: "200ms" }}
          >
            En Ankari Food preparamos comidas, postres y arreglos por encargo.
            Recetas de casa, fruta de temporada y ese detalle que convierte una
            fecha cualquiera en una celebración.
          </p>

          <div
            className="rise mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
            style={{ animationDelay: "280ms" }}
          >
            <Link className="btn btn-primary w-full sm:w-auto" href="/menu">
              Ver el menú
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <a
              className="btn btn-outline w-full sm:w-auto"
              href={orderLink}
              rel="noreferrer"
              target="_blank"
            >
              <WhatsappIcon className="h-4 w-4" />
              Pedir por WhatsApp
            </a>
          </div>

          <ul
            className="rise mt-10 grid gap-2 text-[0.68rem] font-medium uppercase tracking-[0.14em] text-cacao-3 sm:flex sm:flex-wrap sm:items-center sm:gap-x-5"
            style={{ animationDelay: "360ms" }}
          >
            {proof.map((item) => (
              <li className="flex items-center gap-2.5" key={item}>
                <span
                  aria-hidden="true"
                  className="h-1 w-1 shrink-0 rounded-full bg-clay/70"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div
          className="rise relative lg:col-span-6 lg:pl-8"
          style={{ animationDelay: "220ms" }}
        >
          <figure className="relative isolate mx-auto w-full max-w-[30rem] lg:mr-0">
            <div
              aria-hidden="true"
              className="absolute -inset-x-3 -top-3 bottom-3 -z-10 rounded-t-[16rem] rounded-b-[2.25rem] border border-clay/30"
            />

            <div className="relative aspect-[4/5] overflow-hidden rounded-t-[15rem] rounded-b-[2rem] bg-cream-2 shadow-[0_36px_70px_-46px_oklch(0.25_0.04_45/0.65)]">
              <Image
                alt="Rebanada de tarta de frambuesa con pistache sobre un plato oscuro"
                className="object-cover"
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 92vw"
                src="/images/hero.jpg"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-cacao/30 via-transparent to-transparent"
              />
            </div>

            <span className="absolute -right-1 top-10 rotate-3 rounded-full bg-honey px-4 py-2 font-display text-sm italic leading-none text-cacao shadow-[0_8px_20px_-12px_oklch(0.25_0.04_45/0.6)]">
              Pedidos desde 3 h
            </span>

            {featured ? (
              <figcaption className="absolute -bottom-7 left-1/2 w-[min(20rem,92%)] -translate-x-1/2 rounded-2xl border border-line bg-cream/95 p-4 shadow-[0_18px_36px_-30px_oklch(0.25_0.04_45/0.7)] backdrop-blur-sm sm:-left-5 sm:translate-x-0">
                <Link
                  className="group flex items-center justify-between gap-4"
                  href={`/menu/${featured.slug}`}
                >
                  <span>
                    <span className="flex items-center gap-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-clay-deep">
                      <SparkIcon className="h-3 w-3" />
                      Hoy en el taller
                    </span>
                    <span className="mt-1.5 block font-display text-xl leading-tight">
                      {featured.name}
                    </span>
                    <span className="mt-0.5 block text-xs text-cacao-3">
                      {formatPrice(featured.price)} · {featured.unit}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cacao/15 text-clay-deep transition-colors duration-200 group-hover:bg-cacao group-hover:text-cream"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
              </figcaption>
            ) : null}
          </figure>
        </div>
      </div>
    </section>
  );
}
