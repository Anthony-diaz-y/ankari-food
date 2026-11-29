import type { Metadata } from "next";
import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { Notice } from "@/components/admin/field";
import { setProductActiveAction } from "@/app/admin/actions";
import { listAdminProducts } from "@/lib/admin-api";
import { categoryLabels } from "@/lib/admin-labels";
import { attempt } from "@/lib/admin-load";
import { formatPrice } from "@/lib/catalog";

export const metadata: Metadata = { title: "Productos" };

// Reads searchParams per request; a blocking route avoids the instant-shell
// warning that cacheComponents raises for URL data outside <Suspense>.
export const instant = false;

type ProductsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminProductsPage({
  searchParams,
}: ProductsPageProps) {
  const query = await searchParams;
  const error = typeof query.error === "string" ? query.error : null;
  const result = await attempt(() => listAdminProducts());

  return (
    <AdminShell
      actions={
        <Link className="btn btn-primary" href="/admin/products/new">
          Nuevo producto
        </Link>
      }
      title="Productos"
    >
      <div className="grid gap-4">
        {query.saved ? (
          <Notice tone="success">Producto guardado.</Notice>
        ) : null}
        {error ? <Notice>{error}</Notice> : null}
        {!result.ok ? <Notice>{result.message}</Notice> : null}
      </div>

      {result.ok && result.data.length === 0 ? (
        <p className="mt-6 text-sm text-cacao-3">Todavía no hay productos.</p>
      ) : null}

      {result.ok && result.data.length > 0 ? (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">Lista de productos</caption>
            <thead className="bg-cream-2 text-xs uppercase tracking-wider text-cacao-3">
              <tr>
                <th className="p-3" scope="col">
                  <span className="sr-only">Imagen</span>
                </th>
                <th className="p-3" scope="col">
                  Nombre
                </th>
                <th className="p-3" scope="col">
                  Categoría
                </th>
                <th className="p-3" scope="col">
                  Precio
                </th>
                <th className="p-3" scope="col">
                  Estado
                </th>
                <th className="p-3" scope="col">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {result.data.map((product) => (
                <tr className="border-t border-line" key={product.id}>
                  <td className="p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
                    <img
                      alt=""
                      className="h-12 w-12 rounded-lg object-cover"
                      height={48}
                      src={product.images[0]}
                      width={48}
                    />
                  </td>
                  <td className="p-3 font-semibold">{product.name}</td>
                  <td className="p-3">
                    {categoryLabels[product.category] ?? product.category}
                  </td>
                  <td className="p-3">{formatPrice(product.price)}</td>
                  <td className="p-3">
                    <span
                      className={`chip ${product.isActive ? "bg-olive text-cream" : "bg-cream-3 text-cacao-2"}`}
                    >
                      {product.isActive ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        className="btn btn-outline min-h-11 px-4"
                        href={`/admin/products/${product.id}`}
                      >
                        Editar
                        <span className="sr-only"> {product.name}</span>
                      </Link>
                      <form action={setProductActiveAction}>
                        <input name="id" type="hidden" value={product.id} />
                        <input
                          name="active"
                          type="hidden"
                          value={String(!product.isActive)}
                        />
                        <button
                          className="btn btn-outline min-h-11 px-4"
                          type="submit"
                        >
                          {product.isActive ? "Desactivar" : "Activar"}
                          <span className="sr-only"> {product.name}</span>
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </AdminShell>
  );
}
