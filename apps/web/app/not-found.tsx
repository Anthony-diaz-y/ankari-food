import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, WhatsappIcon } from "@/components/icons";
import { orderLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Página no encontrada",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="glow-drift pointer-events-none absolute -right-44 -top-56 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle_at_center,oklch(0.86_0.075_72/0.55),transparent_66%)] blur-2xl"
      />

      <div className="wrap relative py-24 lg:py-36">
        <p className="eyebrow flex items-center gap-3 text-clay-deep">
          <span aria-hidden="true" className="h-px w-8 bg-clay/60" />
          Error 404
        </p>
        <h1 className="mt-6 max-w-[16ch] text-balance font-display text-[clamp(2.6rem,5.6vw,4.6rem)] font-medium leading-[1] tracking-[-0.035em]">
          Esta pieza ya salió del <em className="text-clay">horno</em>.
        </h1>
        <p className="mt-6 max-w-[46ch] text-pretty text-base leading-[1.75] text-cacao-2">
          No encontramos la página que buscas. Puede que el enlace haya cambiado
          o que la pieza ya no esté disponible.
        </p>

        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <Link className="btn btn-primary w-full sm:w-auto" href="/menu">
            Ver el menú
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link className="btn btn-outline w-full sm:w-auto" href="/">
            Volver al inicio
          </Link>
          <a
            className="btn btn-outline w-full sm:w-auto"
            href={orderLink}
            rel="noreferrer"
            target="_blank"
          >
            <WhatsappIcon className="h-4 w-4" />
            Escribirnos
          </a>
        </div>
      </div>
    </section>
  );
}
