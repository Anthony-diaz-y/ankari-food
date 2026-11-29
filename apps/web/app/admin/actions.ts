"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { bffLoginHeaders } from "@/lib/bff-headers";
import {
  adminLoginInputSchema,
  categoryIds,
  categoryUpdateSchema,
  orderStatusSchema,
  type ImageUploadSignature,
} from "@ankari/contracts";
import {
  LOGIN_PATH,
  activateProduct,
  adminLogin,
  clearSession,
  createProduct,
  deactivateProduct,
  requestUploadSignature,
  saveSession,
  updateCategory,
  updateOrderStatus,
  updateProduct,
} from "@/lib/admin-api";
import {
  AdminApiError,
  MESSAGES,
  actionError,
  type ActionState,
} from "@/lib/admin-errors";
import { buildProductInput, formDataToValues } from "@/lib/admin-product-form";

/** Public pages read the catalog through the "catalog" cache tag. */
function refreshCatalog() {
  updateTag("catalog");
}

export async function loginAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = adminLoginInputSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: "Ingresa un correo y una contraseña válidos.",
    };
  }

  try {
    const requestHeaders = await headers();
    const forwarding = bffLoginHeaders(
      requestHeaders.get("x-forwarded-for"),
      requestHeaders.get("x-real-ip"),
      process.env.ANKARI_BFF_SECRET,
    );
    await saveSession(await adminLogin(parsed.data, forwarding));
  } catch (error) {
    if (error instanceof AdminApiError) return actionError(error, "login");
    throw error;
  }
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect(LOGIN_PATH);
}

export async function saveProductAction(
  id: string | null,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const built = buildProductInput(formDataToValues(formData));
  if (!built.ok) {
    return {
      ok: false,
      message: MESSAGES.invalid,
      fieldErrors: built.fieldErrors,
    };
  }

  try {
    if (id) await updateProduct(id, built.input);
    else await createProduct(built.input);
  } catch (error) {
    if (error instanceof AdminApiError) return actionError(error);
    throw error;
  }
  refreshCatalog();
  redirect("/admin/products?saved=1");
}

export async function setProductActiveAction(
  formData: FormData,
): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const activate = formData.get("active") === "true";

  try {
    if (activate) await activateProduct(id);
    else await deactivateProduct(id);
  } catch (error) {
    if (error instanceof AdminApiError) {
      const { message } = actionError(error);
      redirect(`/admin/products?error=${encodeURIComponent(message ?? "")}`);
    }
    throw error;
  }
  refreshCatalog();
  redirect("/admin/products");
}

export async function updateCategoryAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = String(formData.get("id") ?? "");
  if (!(categoryIds as readonly string[]).includes(id)) {
    return { ok: false, message: MESSAGES.notFound };
  }

  const parsed = categoryUpdateSchema.safeParse({
    name: String(formData.get("name") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    image: String(formData.get("image") ?? "").trim(),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0] ?? "form")] =
        "Este campo es obligatorio.";
    }
    return { ok: false, message: MESSAGES.invalid, fieldErrors };
  }

  try {
    await updateCategory(id, parsed.data);
  } catch (error) {
    if (error instanceof AdminApiError) return actionError(error);
    throw error;
  }
  refreshCatalog();
  return { ok: true, message: "Categoría guardada." };
}

export async function updateOrderStatusAction(
  id: string,
  status: string,
): Promise<ActionState> {
  const parsed = orderStatusSchema.safeParse(status);
  if (!parsed.success) return { ok: false, message: MESSAGES.invalid };

  try {
    await updateOrderStatus(id, parsed.data);
  } catch (error) {
    if (error instanceof AdminApiError) return actionError(error);
    throw error;
  }
  return { ok: true, message: "Estado actualizado." };
}

export type SignatureResult =
  | { ok: true; signature: ImageUploadSignature }
  | { ok: false; message: string; unconfigured: boolean };

export async function uploadSignatureAction(): Promise<SignatureResult> {
  try {
    return { ok: true, signature: await requestUploadSignature() };
  } catch (error) {
    if (error instanceof AdminApiError) {
      return {
        ok: false,
        message: actionError(error, "upload").message ?? MESSAGES.unknown,
        unconfigured: error.kind === "unavailable",
      };
    }
    throw error;
  }
}
