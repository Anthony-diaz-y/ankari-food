import type { Metadata } from "next";
import Link from "next/link";
import { orderStatuses, type OrderStatus } from "@ankari/contracts";
import { AdminShell } from "@/components/admin/admin-shell";
import { Notice } from "@/components/admin/field";
import { OrderStatusSelect } from "@/components/admin/order-status-select";
import { listAdminOrders } from "@/lib/admin-api";
import { orderStatusLabels } from "@/lib/admin-labels";
import { attempt } from "@/lib/admin-load";

export const metadata: Metadata = { title: "Pedidos" };

// Reads searchParams per request; a blocking route avoids the instant-shell
// warning that cacheComponents raises for URL data outside <Suspense>.
export const instant = false;

const PAGE_SIZE = 20;

type OrdersPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const dateFormat = new Intl.DateTimeFormat("es-PE", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Lima",
});

function parseStatus(value: unknown): OrderStatus | undefined {
  return (orderStatuses as readonly unknown[]).includes(value)
    ? (value as OrderStatus)
    : undefined;
}

function parsePage(value: unknown): number {
  const page = Number(typeof value === "string" ? value : 1);
  return Number.isInteger(page) && page >= 1 ? page : 1;
}

export default async function AdminOrdersPage({
  searchParams,
}: OrdersPageProps) {
  const query = await searchParams;
  const status = parseStatus(query.status);
  const page = parsePage(query.page);
  const result = await attempt(() =>
    listAdminOrders({ status, page, pageSize: PAGE_SIZE }),
  );

  const href = (target: number) => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (target > 1) params.set("page", String(target));
    const qs = params.toString();
    return qs ? `/admin/orders?${qs}` : "/admin/orders";
  };

  const totalPages = result.ok
    ? Math.max(1, Math.ceil(result.data.total / PAGE_SIZE))
    : 1;

  return (
    <AdminShell title="Pedidos">
      <form
        action="/admin/orders"
        className="mb-6 flex flex-wrap items-end gap-3"
      >
        <div>
          <label
            className="mb-1.5 block text-sm font-semibold"
            htmlFor="status"
          >
            Estado
          </label>
          <select
            className="h-11 rounded-xl border border-line bg-cream px-4 text-sm"
            defaultValue={status ?? ""}
            id="status"
            name="status"
          >
            <option value="">Todos</option>
            {orderStatuses.map((value) => (
              <option key={value} value={value}>
                {orderStatusLabels[value]}
              </option>
            ))}
          </select>
        </div>
        <button className="btn btn-outline" type="submit">
          Filtrar
        </button>
      </form>

      {!result.ok ? <Notice>{result.message}</Notice> : null}

      {result.ok && result.data.items.length === 0 ? (
        <p className="text-sm text-cacao-3">No hay pedidos con este filtro.</p>
      ) : null}

      {result.ok && result.data.items.length > 0 ? (
        <>
          <p className="mb-3 text-sm text-cacao-3">
            {result.data.total} pedido{result.data.total === 1 ? "" : "s"}, más
            recientes primero.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-[56rem] text-left text-sm">
              <caption className="sr-only">Solicitudes de pedido</caption>
              <thead className="bg-cream-2 text-xs uppercase tracking-wider text-cacao-3">
                <tr>
                  <th className="p-3" scope="col">
                    Recibido
                  </th>
                  <th className="p-3" scope="col">
                    Cliente
                  </th>
                  <th className="p-3" scope="col">
                    Producto
                  </th>
                  <th className="p-3" scope="col">
                    Cant.
                  </th>
                  <th className="p-3" scope="col">
                    Para el
                  </th>
                  <th className="p-3" scope="col">
                    Notas
                  </th>
                  <th className="p-3" scope="col">
                    Estado
                  </th>
                </tr>
              </thead>
              <tbody>
                {[...result.data.items]
                  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                  .map((order) => (
                    <tr
                      className="border-t border-line align-top"
                      key={order.id}
                    >
                      <td className="p-3 whitespace-nowrap">
                        {dateFormat.format(new Date(order.createdAt))}
                      </td>
                      <td className="p-3">
                        <p className="font-semibold">{order.customerName}</p>
                        <a
                          className="text-clay-deep underline"
                          href={`https://wa.me/${order.phone.replace(/\D/g, "")}`}
                          rel="noreferrer"
                          target="_blank"
                        >
                          {order.phone}
                          <span className="sr-only">
                            {" "}
                            (abrir WhatsApp con {order.customerName})
                          </span>
                        </a>
                      </td>
                      <td className="p-3">{order.productName}</td>
                      <td className="p-3">{order.quantity}</td>
                      <td className="p-3 whitespace-nowrap">
                        {order.desiredDate}
                      </td>
                      <td className="max-w-[16rem] p-3 text-cacao-2">
                        {order.notes ?? "—"}
                      </td>
                      <td className="p-3">
                        <OrderStatusSelect
                          customerName={order.customerName}
                          id={order.id}
                          status={order.status}
                        />
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <nav
            aria-label="Paginación"
            className="mt-6 flex items-center justify-between gap-4 text-sm"
          >
            {page > 1 ? (
              <Link className="btn btn-outline" href={href(page - 1)}>
                Anterior
              </Link>
            ) : (
              <span />
            )}
            <span>
              Página {result.data.page} de {totalPages}
            </span>
            {page < totalPages ? (
              <Link className="btn btn-outline" href={href(page + 1)}>
                Siguiente
              </Link>
            ) : (
              <span />
            )}
          </nav>
        </>
      ) : null}
    </AdminShell>
  );
}
