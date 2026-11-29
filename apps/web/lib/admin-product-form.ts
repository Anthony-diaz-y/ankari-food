import {
  occasionIds,
  productInputSchema,
  type Product,
  type ProductInput,
} from "@ankari/contracts";
import type { FieldErrors } from "./admin-errors";

/** Raw, string-based product form state (what the inputs hold). */
export type ProductFormValues = {
  slug: string;
  name: string;
  category: string;
  description: string;
  detail: string;
  includes: string;
  notes: string;
  price: string;
  comparePrice: string;
  unit: string;
  occasions: string[];
  favorite: boolean;
  images: string[];
};

export const emptyProductForm: ProductFormValues = {
  slug: "",
  name: "",
  category: "comidas",
  description: "",
  detail: "",
  includes: "",
  notes: "",
  price: "",
  comparePrice: "",
  unit: "",
  occasions: [],
  favorite: false,
  images: [],
};

/** One item per non-empty line. */
export function parseLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function linesToText(lines: readonly string[]): string {
  return lines.join("\n");
}

/** Kebab-case slug without accents, spaces or symbols. */
export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)
    .replace(/-+$/, "");
}

/** "12,50" and "12.50" both work; empty or invalid text gives undefined. */
export function parseNumber(text: string): number | undefined {
  const normalized = text.trim().replace(",", ".");
  if (normalized === "") return undefined;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : undefined;
}

export function productToFormValues(product: Product): ProductFormValues {
  return {
    slug: product.slug,
    name: product.name,
    category: product.category,
    description: product.description,
    detail: product.detail,
    includes: linesToText(product.includes),
    notes: linesToText(product.notes),
    price: String(product.price),
    comparePrice:
      product.comparePrice === undefined ? "" : String(product.comparePrice),
    unit: product.unit,
    occasions: [...product.occasions],
    favorite: product.favorite === true,
    images: [...product.images],
  };
}

const field = (data: FormData, key: string) => {
  const value = data.get(key);
  return typeof value === "string" ? value : "";
};

const fieldList = (data: FormData, key: string) =>
  data
    .getAll(key)
    .filter((value): value is string => typeof value === "string");

/** Reads the form fields; repeated `occasions` and `images` keep their order. */
export function formDataToValues(data: FormData): ProductFormValues {
  return {
    slug: field(data, "slug"),
    name: field(data, "name"),
    category: field(data, "category"),
    description: field(data, "description"),
    detail: field(data, "detail"),
    includes: field(data, "includes"),
    notes: field(data, "notes"),
    price: field(data, "price"),
    comparePrice: field(data, "comparePrice"),
    unit: field(data, "unit"),
    occasions: fieldList(data, "occasions"),
    favorite: data.get("favorite") === "on",
    images: fieldList(data, "images")
      .map((value) => value.trim())
      .filter((value) => value.length > 0),
  };
}

export const fieldMessages: Record<string, string> = {
  slug: "El slug solo admite minúsculas, números y guiones (ej. torta-de-limon).",
  name: "Escribe el nombre (hasta 120 caracteres).",
  category: "Elige una categoría.",
  description: "Escribe la descripción corta (hasta 500 caracteres).",
  detail: "Escribe el detalle (hasta 2000 caracteres).",
  includes: "Máximo 20 elementos de hasta 200 caracteres.",
  notes: "Máximo 20 notas de hasta 200 caracteres.",
  price: "El precio debe ser un número mayor que 0.",
  comparePrice: "El precio anterior debe ser mayor que el precio actual.",
  unit: "Indica la unidad (ej. porción, caja de 6).",
  images: "Agrega al menos una imagen (máximo 10).",
  occasions: "Ocasión no válida.",
};

export type BuildProductResult =
  { ok: true; input: ProductInput } | { ok: false; fieldErrors: FieldErrors };

/** Converts form state into a validated `ProductInput`. */
export function buildProductInput(
  values: ProductFormValues,
): BuildProductResult {
  const comparePrice = parseNumber(values.comparePrice);
  const candidate = {
    slug: values.slug.trim(),
    name: values.name,
    category: values.category,
    description: values.description,
    detail: values.detail,
    includes: parseLines(values.includes),
    notes: parseLines(values.notes),
    price: parseNumber(values.price),
    ...(comparePrice === undefined ? {} : { comparePrice }),
    unit: values.unit,
    images: values.images,
    occasions: values.occasions.filter((id) =>
      (occasionIds as readonly string[]).includes(id),
    ),
    ...(values.favorite ? { favorite: true } : {}),
  };

  // A non-empty but unparsable comparePrice must not silently disappear.
  const invalidCompare =
    values.comparePrice.trim() !== "" && comparePrice === undefined;

  const parsed = productInputSchema.safeParse(candidate);
  if (parsed.success && !invalidCompare) {
    return { ok: true, input: parsed.data };
  }

  const fieldErrors: FieldErrors = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const name = String(issue.path[0] ?? "form");
      fieldErrors[name] ??= fieldMessages[name] ?? issue.message;
    }
  }
  if (invalidCompare) fieldErrors.comparePrice = fieldMessages.comparePrice;
  return { ok: false, fieldErrors };
}
