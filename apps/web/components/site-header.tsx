"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems, orderLink, site } from "@/lib/site";
import { Wordmark } from "./wordmark";
import { ScrollProgress } from "./scroll-progress";
import { CloseIcon, MenuIcon, WhatsappIcon } from "./icons";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="relative sticky top-0 z-50 border-b border-line/70 bg-cream/85 backdrop-blur-md">
      <div className="wrap flex h-[4.75rem] items-center justify-between gap-6">
        <Link
          aria-label={`${site.name}, ir al inicio`}
          className="rounded-sm"
          href="/"
        >
          <Wordmark />
        </Link>

        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-8 lg:flex"
        >
          {navItems.map((item) => {
            const isActive = item.href === "/menu" && pathname === "/menu";

            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={`group relative py-2 text-sm font-medium transition-colors duration-200 hover:text-cacao ${
                  isActive ? "text-cacao" : "text-cacao-2"
                }`}
                href={item.href}
                key={item.href}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-clay transition-transform duration-200 ease-out ${
                    isActive
                      ? "scale-x-100"
                      : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link className="btn btn-outline hidden sm:inline-flex" href="/admin">
            Admin
          </Link>
          <a
            className="btn btn-primary hidden sm:inline-flex"
            href={orderLink}
            rel="noreferrer"
            target="_blank"
          >
            <WhatsappIcon className="h-4 w-4" />
            Hacer un pedido
          </a>
          <button
            aria-controls="menu-movil"
            aria-expanded={open}
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-cacao/15 text-cacao transition-colors duration-200 hover:bg-cream-2 lg:hidden"
            onClick={() => setOpen((value) => !value)}
            type="button"
          >
            {open ? (
              <CloseIcon className="h-5 w-5" />
            ) : (
              <MenuIcon className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {open ? (
        <div
          className="card-enter border-t border-line/70 bg-cream lg:hidden"
          id="menu-movil"
        >
          <nav
            aria-label="Navegación móvil"
            className="wrap flex flex-col py-4"
          >
            {navItems.map((item, index) => {
              const isActive = item.href === "/menu" && pathname === "/menu";

              return (
                <Link
                  aria-current={isActive ? "page" : undefined}
                  className={`group flex items-center justify-between border-b border-line/70 py-4 transition-colors duration-200 hover:text-clay-deep ${
                    isActive ? "text-clay-deep" : ""
                  }`}
                  href={item.href}
                  key={item.href}
                  onClick={() => setOpen(false)}
                >
                  <span className="flex items-baseline gap-3">
                    <span className="text-[0.65rem] tabular-nums tracking-[0.18em] text-cacao-3">
                      0{index + 1}
                    </span>
                    <span className="font-display text-2xl">{item.label}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-clay transition-transform duration-200 group-hover:translate-x-0.5"
                  >
                    →
                  </span>
                </Link>
              );
            })}
            <a
              className="btn btn-primary mt-5 sm:hidden"
              href={orderLink}
              rel="noreferrer"
              target="_blank"
            >
              <WhatsappIcon className="h-4 w-4" />
              Hacer un pedido
            </a>
            <Link
              className="btn btn-outline mt-3 sm:hidden"
              href="/admin"
              onClick={() => setOpen(false)}
            >
              Admin
            </Link>
            <p className="mt-5 text-xs leading-relaxed text-cacao-3">
              Anticipación {site.leadTimeShort} · {site.delivery}
            </p>
          </nav>
        </div>
      ) : null}

      <ScrollProgress />
    </header>
  );
}
