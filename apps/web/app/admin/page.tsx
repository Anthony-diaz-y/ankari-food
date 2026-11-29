import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { Notice } from "@/components/admin/field";
import { listAdminOrders, listAdminProducts } from "@/lib/admin-api";
import { attempt } from "@/lib/admin-load";

// Admin data must be fresh on every visit: a blocking route instead of a
// cached or streamed shell (avoids the cacheComponents uncached-data warning).
export const instant = false;

export default async function AdminHomePage() {
  const [orders, products] = await Promise.all([
    attempt(() => listAdminOrders({ status: "pending", pageSize: 1 })),
    attempt(() => listAdminProducts()),
  ]);

  const active = products.ok
    ? products.data.filter((product) => product.isActive).length
    : null;
  const inactive = products.ok ? products.data.length - (active ?? 0) : null;

  const cards = [
    {
      label: "Pedidos pendientes",
      value: orders.ok ? orders.data.total : null,
      href: "/admin/orders?status=pending",
      cta: "Ver pedidos",
    },
    {
      label: "Productos activos",
      value: active,
      href: "/admin/products",
      cta: "Gestionar productos",
    },
    {
      label: "Productos inactivos",
      value: inactive,
      href: "/admin/products",
      cta: "Revisar inactivos",
    },
  ];

  return (
    <AdminShell title="Resumen">
      <div className="grid gap-4">
        {!orders.ok ? <Notice>{orders.message}</Notice> : null}
        {!products.ok ? <Notice>{products.message}</Notice> : null}
      </div>
      <ul className="mt-4 grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <li
            className="rounded-2xl border border-line bg-cream-2 p-6"
            key={card.label}
          >
            <p className="text-sm text-cacao-3">{card.label}</p>
            <p className="mt-2 font-display text-4xl">{card.value ?? "—"}</p>
            <Link className="link-arrow mt-3" href={card.href}>
              {card.cta}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-8 flex flex-wrap gap-3">
        <Link className="btn btn-primary" href="/admin/products/new">
          Nuevo producto
        </Link>
        <Link className="btn btn-outline" href="/admin/categories">
          Editar categorías
        </Link>
      </p>
    </AdminShell>
  );
}
