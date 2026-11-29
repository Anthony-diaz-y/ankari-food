export type AdminErrorKind =
  | "unauthorized"
  | "invalid"
  | "conflict"
  | "not-found"
  | "throttled"
  | "unavailable"
  | "network"
  | "unknown";

export type FieldErrors = Record<string, string>;

export class AdminApiError extends Error {
  constructor(
    readonly kind: AdminErrorKind,
    readonly status: number,
    message: string,
    readonly fieldErrors: FieldErrors = {},
  ) {
    super(message);
    this.name = "AdminApiError";
  }
}

export type ErrorContext = "default" | "login" | "upload";

export const MESSAGES = {
  invalidCredentials: "Credenciales inválidas.",
  throttled: "Demasiados intentos, espera un minuto e inténtalo de nuevo.",
  conflict: "Ya existe un producto con ese slug. Elige otro.",
  invalid: "Revisa los campos marcados.",
  notFound: "No encontramos el recurso solicitado.",
  unavailable: "El servicio no está disponible por ahora. Inténtalo luego.",
  uploadUnconfigured:
    "Configura Cloudinary para subir imágenes. Mientras tanto, pega la URL de una imagen.",
  network: "No pudimos conectar con la API. Revisa tu conexión.",
  unknown: "Ocurrió un error inesperado. Inténtalo de nuevo.",
  session: "Tu sesión expiró. Ingresa de nuevo.",
} as const;

/** Flattens the API's `{ errors: { field: [msg] } }` into one message per field. */
export function parseFieldErrors(body: unknown): FieldErrors {
  if (typeof body !== "object" || body === null) return {};
  const errors = (body as { errors?: unknown }).errors;
  if (typeof errors !== "object" || errors === null) return {};

  const result: FieldErrors = {};
  for (const [field, value] of Object.entries(errors)) {
    const messages = (Array.isArray(value) ? value : [value]).filter(
      (item): item is string => typeof item === "string" && item.length > 0,
    );
    if (messages.length > 0) result[field] = messages.join(" ");
  }
  return result;
}

function detailOf(body: unknown): string | null {
  if (typeof body !== "object" || body === null) return null;
  const detail = (body as { detail?: unknown }).detail;
  return typeof detail === "string" && detail.length > 0 ? detail : null;
}

/** Maps an API error response to a typed error. */
export function errorFromResponse(
  status: number,
  body: unknown,
): AdminApiError {
  const detail = detailOf(body);
  switch (status) {
    case 400:
    case 422:
      return new AdminApiError(
        "invalid",
        status,
        detail ?? MESSAGES.invalid,
        parseFieldErrors(body),
      );
    case 401:
      return new AdminApiError(
        "unauthorized",
        status,
        detail ?? MESSAGES.invalidCredentials,
      );
    case 404:
      return new AdminApiError("not-found", status, MESSAGES.notFound);
    case 409:
      return new AdminApiError(
        "conflict",
        status,
        detail ?? MESSAGES.conflict,
        {
          slug: MESSAGES.conflict,
        },
      );
    case 429:
      return new AdminApiError("throttled", status, MESSAGES.throttled);
    case 503:
      return new AdminApiError(
        "unavailable",
        status,
        detail ?? MESSAGES.unavailable,
      );
    default:
      return new AdminApiError("unknown", status, MESSAGES.unknown);
  }
}

/** Spanish, user-facing message for any thrown value. */
export function describeAdminError(
  error: unknown,
  context: ErrorContext = "default",
): string {
  if (!(error instanceof AdminApiError)) return MESSAGES.unknown;

  switch (error.kind) {
    case "unauthorized":
      return context === "login"
        ? MESSAGES.invalidCredentials
        : MESSAGES.session;
    case "invalid":
      return MESSAGES.invalid;
    case "conflict":
      return MESSAGES.conflict;
    case "not-found":
      return MESSAGES.notFound;
    case "throttled":
      return MESSAGES.throttled;
    case "unavailable":
      return context === "upload"
        ? MESSAGES.uploadUnconfigured
        : MESSAGES.unavailable;
    case "network":
      return MESSAGES.network;
    default:
      return MESSAGES.unknown;
  }
}

/** Serializable result returned by server actions to client forms. */
export type ActionState = {
  ok: boolean;
  message?: string;
  fieldErrors?: FieldErrors;
};

export function actionError(
  error: unknown,
  context: ErrorContext = "default",
): ActionState {
  return {
    ok: false,
    message: describeAdminError(error, context),
    fieldErrors: error instanceof AdminApiError ? error.fieldErrors : {},
  };
}
