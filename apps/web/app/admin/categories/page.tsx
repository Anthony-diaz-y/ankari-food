import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { CategoryForm } from "@/components/admin/category-form";
import { Notice } from "@/components/admin/field";
import { listAdminCategories } from "@/lib/admin-api";
import { attempt } from "@/lib/admin-load";

export const metadata: Metadata = { title: "Categorías" };

// Admin data must be fresh on every visit: a blocking route instead of a
// cached or streamed shell (avoids the cacheComponents uncached-data warning).
export const instant = false;

export default async function AdminCategoriesPage() {
  const result = await attempt(() => listAdminCategories());

  return (
    <AdminShell title="Categorías">
      <p className="mb-6 max-w-prose text-sm text-cacao-3">
        Las tres categorías son fijas; aquí editas su nombre, descripción e
        imagen.
      </p>
      {!result.ok ? <Notice>{result.message}</Notice> : null}
      {result.ok ? (
        <div className="grid gap-6 lg:grid-cols-3">
          {result.data.map((category) => (
            <CategoryForm category={category} key={category.id} />
          ))}
        </div>
      ) : null}
    </AdminShell>
  );
}
