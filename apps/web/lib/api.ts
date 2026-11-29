import {
  categorySchema,
  occasionSchema,
  productSchema,
  type Category,
  type Occasion,
  type Product,
} from "@ankari/contracts";
import {
  fallbackCategories,
  fallbackOccasions,
  fallbackProducts,
} from "./fallback-catalog";

/** Result of a catalog read; `fallback` is true when bundled data was used. */
export type Loaded<T> = { data: T; fallback: boolean };

type Parser<T> = { parse: (input: unknown) => T };

const REQUEST_TIMEOUT_MS = 5000;

export function apiBaseUrl() {
  const url = process.env.NEXT_PUBLIC_API_URL?.trim();
  return url ? url.replace(/\/+$/, "") : null;
}

class NotFoundError extends Error {}

async function request<T>(path: string, schema: Parser<T>): Promise<T> {
  const base = apiBaseUrl();
  if (!base) throw new Error("NEXT_PUBLIC_API_URL is not set");

  const response = await fetch(`${base}${path}`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (response.status === 404) throw new NotFoundError(path);
  if (!response.ok) throw new Error(`${path} responded ${response.status}`);

  return schema.parse(await response.json());
}

async function withFallback<T>(
  path: string,
  schema: Parser<T>,
  fallback: () => T,
): Promise<Loaded<T>> {
  try {
    return { data: await request(path, schema), fallback: false };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    console.warn(
      `[ankari-web] API unavailable for ${path}, using bundled catalog: ${reason}`,
    );
    return { data: fallback(), fallback: true };
  }
}

export function loadCategories(): Promise<Loaded<Category[]>> {
  return withFallback("/categories", categorySchema.array(), () => [
    ...fallbackCategories,
  ]);
}

export function loadOccasions(): Promise<Loaded<Occasion[]>> {
  return withFallback("/occasions", occasionSchema.array(), () => [
    ...fallbackOccasions,
  ]);
}

export function loadProducts(): Promise<Loaded<Product[]>> {
  return withFallback("/products", productSchema.array(), () => [
    ...fallbackProducts,
  ]);
}

/** `data` is null when the product does not exist (API answered 404). */
export async function loadProduct(
  slug: string,
): Promise<Loaded<Product | null>> {
  const path = `/products/${encodeURIComponent(slug)}`;

  try {
    return { data: await request(path, productSchema), fallback: false };
  } catch (error) {
    if (error instanceof NotFoundError) return { data: null, fallback: false };

    const reason = error instanceof Error ? error.message : String(error);
    console.warn(
      `[ankari-web] API unavailable for ${path}, using bundled catalog: ${reason}`,
    );
    return {
      data: fallbackProducts.find((product) => product.slug === slug) ?? null,
      fallback: true,
    };
  }
}
