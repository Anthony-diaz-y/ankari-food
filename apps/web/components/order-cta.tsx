import Link from "next/link";
import { orderLink, site } from "@/lib/site";
import { ArrowUpRight, WhatsappIcon } from "./icons";
import { Reveal } from "./reveal";

export function OrderCta() {
  return (
    <section
      className="relative overflow-hidden bg-clay text-cream"
      id="pedidos"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-48 h-[34rem] w-[34rem] rounded-full border border-cream/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 top-24 hidden h-[22rem] w-[22rem] rounded-full border border-cream/10 lg:block"
      />

      <div className="wrap relative py-20 lg:py-24">
        <Reveal className="max-w-[44rem]">
          <p className="eyebrow flex items-center gap-3 text-cream/90">
            <span aria-hidden="true" className="h-px w-8 bg-cream/40" />
            Pedidos
          </p>
          <h2 className="mt-5 max-w-[16ch] text-balance font-display text-[clamp(2.2rem,4.2vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.03em]">
            ¿Antojo para hoy o sorpresa para alguien?
          </h2>
          <p className="mt-6 max-w-[44ch] text-pretty text-sm leading-[1.8] text-cream/95 sm:text-[0.95rem]">
            Escríbenos por WhatsApp con la fecha, el número de personas y lo que
            tienes en mente. Te respondemos con opciones, precio y
            disponibilidad.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              className="btn btn-light"
              href={orderLink}
              rel="noreferrer"
              target="_blank"
            >
              <WhatsappIcon className="h-4 w-4" />
              Escribir por WhatsApp
            </a>
            <Link className="btn btn-ghost-light" href="/menu#explorar">
              Volver al menú
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-cream/20 pt-5 text-xs text-cream/85">
            <span>
              <span className="font-semibold text-cream">Anticipación:</span>{" "}
              {site.leadTime}
            </span>
            <span
              aria-hidden="true"
              className="hidden h-3 w-px bg-cream/25 sm:block"
            />
            <span>{site.delivery}</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
