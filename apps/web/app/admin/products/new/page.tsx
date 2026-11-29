import type { Metadata } from "next";
import { saveProductAction } from "@/app/admin/actions";
import { AdminShell } from "@/components/admin/admin-shell";
import { ProductForm } from "@/components/admin/product-form";
import { emptyProductForm } from "@/lib/admin-product-form";

export const metadata: Metadata = { title: "Nuevo producto" };

// Admin data must be fresh on every visit: a blocking route instead of a
// cached or streamed shell (avoids the cacheComponents uncached-data warning).
export const instant = false;

export default function NewProductPage() {
  return (
    <AdminShell title="Nuevo producto">
      <ProductForm
        action={saveProductAction.bind(null, null)}
        initialValues={emptyProductForm}
        submitLabel="Crear producto"
        suggestSlug
      />
    </AdminShell>
  );
}
