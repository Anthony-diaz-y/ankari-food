import Link from "next/link";
import type { ReactNode } from "react";
import { logoutAction } from "@/app/admin/actions";
import { requireSession } from "@/lib/admin-api";
import { Wordmark } from "../wordmark";

const links = [
  { href: "/admin", label: "Resumen" },
  { href: "/admin/products", label: "Productos" },
  { href: "/admin/categories", label: "Categorías" },
  { href: "/admin/orders", label: "Pedidos" },
];

type AdminShellProps = {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
};

export async function AdminShell({
  title,
  actions,
  children,
}: AdminShellProps) {
  await requireSession();
  return (
    <div className="min-h-dvh bg-cream">
      <header className="border-b border-line/70 bg-cream-2">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
          <Link aria-label="Panel de administración" href="/admin">
            <Wordmark />
          </Link>
          <nav aria-label="Administración" className="flex flex-wrap gap-1">
            {links.map((link) => (
              <Link
                className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-cacao-2 hover:bg-cream-3"
                href={link.href}
                key={link.href}
              >
                {link.label}
              </Link>
            ))}
            <Link
              className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-cacao-3 hover:bg-cream-3"
              href="/"
              target="_blank"
            >
              Ver sitio
            </Link>
          </nav>
          <form action={logoutAction}>
            <button className="btn btn-outline" type="submit">
              Cerrar sesión
            </button>
          </form>
        </div>
      </header>
      <div className="wrap py-8 lg:py-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-3xl">{title}</h1>
          {actions}
        </div>
        {children}
      </div>
    </div>
  );
}
