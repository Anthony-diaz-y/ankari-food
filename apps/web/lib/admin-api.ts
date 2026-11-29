// Server-only admin API client. Never import this from a Client Component:
// it reads the httpOnly session cookie and the bearer token never leaves the
// server. (The `server-only` package is not a dependency, so this is a
// convention backed by `next/headers`, which fails in client bundles.)
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  adminProductSchema,
  adminSessionSchema,
  categorySchema,
  imageUploadSignatureSchema,
  orderRequestSchema,
  type AdminLoginInput,
  type AdminProduct,
  type AdminSession,
  type Category,
  type CategoryUpdate,
  type ImageUploadSignature,
  type OrderRequest,
  type OrderStatus,
  type ProductInput,
} from "@ankari/contracts";
import { SESSION_COOKIE, sessionCookieOptions } from "./admin-cookie";
import { AdminApiError, errorFromResponse } from "./admin-errors";

const REQUEST_TIMEOUT_MS = 10_000;
export const LOGIN_PATH = "/admin/login";

type Parser<T> = { parse: (input: unknown) => T };

/** Server-only ANKARI_API_URL wins; NEXT_PUBLIC_API_URL is the fallback. */
export function adminBaseUrl(): string {
  const url = (
    process.env.ANKARI_API_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim()
  )?.replace(/\/+$/, "");
  if (!url) {
    throw new AdminApiError(
      "unavailable",
      0,
      "Falta ANKARI_API_URL (o NEXT_PUBLIC_API_URL) en el servidor.",
    );
  }
  return url;
}

export async function readSessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}

export async function saveSession(session: AdminSession): Promise<void> {
  const store = await cookies();
  store.set(
    SESSION_COOKIE,
    session.token,
    sessionCookieOptions(session.expiresAt),
  );
}

/** Deletes the cookie; only allowed in Server Actions and Route Handlers. */
export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

async function expireSessionAndRedirect(): Promise<never> {
  try {
    await clearSession();
  } catch {
    // Rendering context: cookies are read-only. The proxy clears the stale
    // cookie when it sees ?expired=1 on the login page.
  }
  redirect(`${LOGIN_PATH}?expired=1`);
}

/** Server-side gate for pages: no cookie, no admin UI (the API still validates the token). */
export async function requireSession(): Promise<void> {
  if (!(await readSessionToken())) await expireSessionAndRedirect();
}

type RequestOptions<T> = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | undefined>;
  schema?: Parser<T>;
  /** Login is the only unauthenticated call; a 401 there is a plain error. */
  anonymous?: boolean;
  extraHeaders?: Record<string, string>;
};

async function call<T = void>(
  path: string,
  options: RequestOptions<T> = {},
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...options.extraHeaders,
  };

  if (!options.anonymous) {
    const token = await readSessionToken();
    if (!token) return expireSessionAndRedirect();
    headers.Authorization = `Bearer ${token}`;
  }
  // Read the cookie before the env: that keeps every admin page dynamic, so a
  // build without API variables never bakes an error into prerendered HTML.
  const base = adminBaseUrl();
  if (options.body !== undefined) headers["Content-Type"] = "application/json";

  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const qs = search.size > 0 ? `?${search}` : "";

  let response: Response;
  try {
    response = await fetch(`${base}${path}${qs}`, {
      method: options.method ?? "GET",
      headers,
      body:
        options.body === undefined ? undefined : JSON.stringify(options.body),
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new AdminApiError("network", 0, "No pudimos conectar con la API.");
  }

  if (response.status === 401 && !options.anonymous) {
    return expireSessionAndRedirect();
  }
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    throw errorFromResponse(response.status, body);
  }
  if (!options.schema) return undefined as T;

  try {
    return options.schema.parse(await response.json());
  } catch {
    throw new AdminApiError(
      "unknown",
      response.status,
      "La API devolvió una respuesta inesperada.",
    );
  }
}

const enc = encodeURIComponent;

export const adminLogin = (
  input: AdminLoginInput,
  extraHeaders: Record<string, string> = {},
) =>
  call("/admin/auth/login", {
    method: "POST",
    body: input,
    extraHeaders,
    schema: adminSessionSchema,
    anonymous: true,
  });

export const listAdminProducts = () =>
  call("/admin/products", { schema: adminProductSchema.array() });

export const getAdminProduct = (id: string) =>
  call<AdminProduct>(`/admin/products/${enc(id)}`, {
    schema: adminProductSchema,
  });

export const createProduct = (input: ProductInput) =>
  call("/admin/products", { method: "POST", body: input });

export const updateProduct = (id: string, input: ProductInput) =>
  call(`/admin/products/${enc(id)}`, { method: "PUT", body: input });

export const deactivateProduct = (id: string) =>
  call(`/admin/products/${enc(id)}`, { method: "DELETE" });

export const activateProduct = (id: string) =>
  call(`/admin/products/${enc(id)}/activate`, { method: "POST" });

export const listAdminCategories = () =>
  call<Category[]>("/admin/categories", { schema: categorySchema.array() });

export const updateCategory = (id: string, update: CategoryUpdate) =>
  call(`/admin/categories/${enc(id)}`, { method: "PATCH", body: update });

export type OrderPage = {
  items: OrderRequest[];
  total: number;
  page: number;
  pageSize: number;
};

const orderPageSchema = {
  parse(input: unknown): OrderPage {
    const value = input as Partial<OrderPage>;
    return {
      items: orderRequestSchema.array().parse(value.items),
      total: Number(value.total),
      page: Number(value.page),
      pageSize: Number(value.pageSize),
    };
  },
};

export const listAdminOrders = (query: {
  page?: number;
  pageSize?: number;
  status?: OrderStatus;
}) => call("/admin/orders", { query, schema: orderPageSchema });

export const updateOrderStatus = (id: string, status: OrderStatus) =>
  call(`/admin/orders/${enc(id)}`, { method: "PATCH", body: { status } });

export const requestUploadSignature = () =>
  call<ImageUploadSignature>("/admin/uploads/signature", {
    method: "POST",
    schema: imageUploadSignatureSchema,
  });
