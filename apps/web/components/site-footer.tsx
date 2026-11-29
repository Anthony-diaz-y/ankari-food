import Link from "next/link";
import { navItems, site, whatsappLink } from "@/lib/site";
import { InstagramIcon, WhatsappIcon } from "./icons";
import { Wordmark } from "./wordmark";

export function SiteFooter() {
  return (
    <footer className="scroll-mt-4 bg-cream" id="contacto">
      <div className="wrap py-16 lg:py-20">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Wordmark />
            <p className="mt-4 max-w-[30ch] text-sm leading-relaxed text-cacao-3">
              Cocina y repostería artesanal por encargo en {site.city}.
            </p>
            <p className="mt-6 font-display text-lg italic text-clay-deep">
              Hecho con calma en casa.
            </p>
          </div>

          <nav aria-label="Explorar" className="md:col-span-2">
            <h2 className="eyebrow text-cacao-3">Explora</h2>
            <ul className="mt-4 space-y-2.5">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    className="text-sm text-cacao-2 underline-offset-4 transition-colors hover:text-cacao hover:underline"
                    href={item.href}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <h2 className="eyebrow text-cacao-3">Contacto</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-cacao-2">
              <li>
                <a
                  className="underline-offset-4 transition-colors hover:text-cacao hover:underline"
                  href={whatsappLink("Hola Ankari, quisiera hacer un pedido.")}
                  rel="noreferrer"
                  target="_blank"
                >
                  {site.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  className="underline-offset-4 transition-colors hover:text-cacao hover:underline"
                  href={`mailto:${site.email}`}
                >
                  {site.email}
                </a>
              </li>
              <li className="max-w-[26ch] text-cacao-3">{site.hours}</li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="eyebrow text-cacao-3">Síguenos</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-cacao-2">
              <li>
                <a
                  className="inline-flex items-center gap-2 underline-offset-4 transition-colors hover:text-cacao hover:underline"
                  href={whatsappLink("Hola Ankari, quisiera hacer un pedido.")}
                  rel="noreferrer"
                  target="_blank"
                >
                  <WhatsappIcon className="h-4 w-4" />
                  WhatsApp
                </a>
              </li>
              <li>
                <a
                  className="inline-flex items-center gap-2 underline-offset-4 transition-colors hover:text-cacao hover:underline"
                  href={site.instagramUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  <InstagramIcon className="h-4 w-4" />
                  {site.instagramHandle}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-[0.68rem] text-cacao-3 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {site.name}. Todos los derechos reservados.</p>
          <p>Hecho en {site.city}.</p>
        </div>
      </div>
    </footer>
  );
}
