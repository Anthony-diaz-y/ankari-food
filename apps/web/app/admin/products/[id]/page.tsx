import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { saveProductAction } from "@/app/admin/actions";
import { AdminShell } from "@/components/admin/admin-shell";
import { Notice } from "@/components/admin/field";
import { ProductForm } from "@/components/admin/product-form";
import { getAdminProduct } from "@/lib/admin-api";
import { AdminApiError } from "@/lib/admin-errors";
import { attempt } from "@/lib/admin-load";
import { productToFormValues } from "@/lib/admin-product-form";

export const metadata: Metadata = { title: "Editar producto" };

type EditProductPageProps = { params: Promise<{ id: string }> };

export default async function EditProductPage({
  params,
}: EditProductPageProps) {
  const { id } = await params;
  const result = await attempt(async () => {
    try {
      return await getAdminProduct(id);
    } catch (error) {
      if (error instanceof AdminApiError && error.kind === "not-found") {
        notFound();
      }
      throw error;
    }
  });

  if (!result.ok) {
    return (
      <AdminShell title="Editar producto">
        <Notice>{result.message}</Notice>
        <Link className="link-arrow mt-4" href="/admin/products">
          Volver a productos
        </Link>
      </AdminShell>
    );
  }

  return (
    <AdminShell
      actions={
        <span
          className={`chip ${result.data.isActive ? "bg-olive text-cream" : "bg-cream-3 text-cacao-2"}`}
        >
          {result.data.isActive ? "Activo" : "Inactivo"}
        </span>
      }
      title={`Editar: ${result.data.name}`}
    >
      <ProductForm
        action={saveProductAction.bind(null, id)}
        initialValues={productToFormValues(result.data)}
        submitLabel="Guardar cambios"
        suggestSlug={false}
      />
    </AdminShell>
  );
}

// The root layout reads the pathname (HideOnAdmin), which is only known at
// request time for this dynamic route; the page is per-request anyway.
export const instant = false;
