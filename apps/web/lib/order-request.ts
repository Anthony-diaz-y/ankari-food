import {
  orderRequestCreatedSchema,
  orderRequestInputSchema,
} from "@ankari/contracts";

export type OrderFormValues = {
  customerName: string;
  phone: string;
  quantity: string;
  desiredDate: string;
  notes: string;
};

export const orderFields = [
  "customerName",
  "phone",
  "quantity",
  "desiredDate",
  "notes",
] as const;

export type OrderField = (typeof orderFields)[number];
export type OrderFieldErrors = Partial<Record<OrderField, string>>;

export const fieldMessages: Record<OrderField, string> = {
  customerName: "Escribe tu nombre (mínimo 2 letras).",
  phone: "Ingresa un celular peruano válido (9 dígitos, empieza con 9).",
  quantity: "La cantidad debe ser un número entre 1 y 50.",
  desiredDate: "Elige una fecha válida (hoy o posterior).",
  notes: "Las notas pueden tener hasta 500 caracteres.",
};

export const THROTTLED_MESSAGE = "Demasiados intentos, espera un minuto";
export const NETWORK_MESSAGE =
  "No pudimos enviar tu solicitud. Revisa tu conexión o escríbenos directo por WhatsApp.";
export const GENERIC_ERROR_MESSAGE =
  "No pudimos registrar tu solicitud. Inténtalo de nuevo o escríbenos por WhatsApp.";
export const INVALID_MESSAGE =
  "Revisa los datos: la fecha no puede ser pasada y la pieza debe seguir disponible.";

export type OrderPayload = ReturnType<typeof orderRequestInputSchema.parse>;

export type BuildResult =
  | { ok: true; payload: OrderPayload }
  | { ok: false; fieldErrors: OrderFieldErrors };

const isOrderField = (value: unknown): value is OrderField =>
  typeof value === "string" &&
  (orderFields as readonly string[]).includes(value);

/** Validates the raw form with the shared contract and normalizes it. */
export function buildOrderPayload(
  productSlug: string,
  values: OrderFormValues,
): BuildResult {
  const quantityText = values.quantity.trim();
  const notes = values.notes.trim();

  const parsed = orderRequestInputSchema.safeParse({
    customerName: values.customerName,
    phone: values.phone,
    productSlug,
    quantity: quantityText === "" ? Number.NaN : Number(quantityText),
    desiredDate: values.desiredDate,
    ...(notes ? { notes } : {}),
  });

  if (parsed.success) return { ok: true, payload: parsed.data };

  const fieldErrors: OrderFieldErrors = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0];
    if (isOrderField(field) && !fieldErrors[field]) {
      fieldErrors[field] = fieldMessages[field];
    }
  }
  return { ok: false, fieldErrors };
}

export type SubmitResult =
  | { status: "success"; id: string; whatsappUrl: string }
  | { status: "invalid"; fieldErrors: OrderFieldErrors; message: string }
  | { status: "throttled"; message: string }
  | { status: "network"; message: string }
  | { status: "error"; message: string };

/** Extracts per-field hints from a 400 body, tolerating several shapes. */
export function extractFieldErrors(body: unknown): OrderFieldErrors {
  const result: OrderFieldErrors = {};
  if (!body || typeof body !== "object") return result;
  const record = body as Record<string, unknown>;
  const source = record.errors ?? record.fieldErrors ?? record.issues;

  const mark = (key: unknown) => {
    if (isOrderField(key)) result[key] = fieldMessages[key];
  };

  if (Array.isArray(source)) {
    for (const item of source) {
      if (item && typeof item === "object") {
        const entry = item as Record<string, unknown>;
        const path = entry.path ?? entry.field;
        mark(Array.isArray(path) ? path[0] : path);
      }
    }
  } else if (source && typeof source === "object") {
    Object.keys(source).forEach(mark);
  }

  return result;
}

export async function submitOrderRequest(
  apiUrl: string,
  payload: OrderPayload,
  fetchImpl: typeof fetch = fetch,
): Promise<SubmitResult> {
  let response: Response;
  try {
    response = await fetchImpl(`${apiUrl.replace(/\/+$/, "")}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    return { status: "network", message: NETWORK_MESSAGE };
  }

  if (response.status === 429) {
    return { status: "throttled", message: THROTTLED_MESSAGE };
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (response.status === 400) {
    return {
      status: "invalid",
      fieldErrors: extractFieldErrors(body),
      message: INVALID_MESSAGE,
    };
  }

  if (response.status === 201) {
    const created = orderRequestCreatedSchema.safeParse(body);
    if (created.success) {
      return { status: "success", ...created.data };
    }
  }

  return { status: "error", message: GENERIC_ERROR_MESSAGE };
}

/** Today's date in Lima as YYYY-MM-DD (Lima has no DST: UTC-5). */
export function limaToday(now: Date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Lima",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
