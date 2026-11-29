import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { loadEnvFile } from "node:process";
import { z } from "zod";

export const APP_CONFIG = Symbol("APP_CONFIG");

const DEFAULT_WHATSAPP_NUMBER = "51940343901";

/** Empty or blank values count as unset (hosting dashboards often leave them empty). */
const optionalText = z
  .string()
  .optional()
  .transform((value) => {
    const trimmed = value?.trim();
    return trimmed ? trimmed : undefined;
  });

const CLOUDINARY_VARIABLES = [
  ["ANKARI_CLOUDINARY_CLOUD_NAME", "cloudName"],
  ["ANKARI_CLOUDINARY_API_KEY", "apiKey"],
  ["ANKARI_CLOUDINARY_API_SECRET", "apiSecret"],
] as const;

const rawSchema = z.object({
  NODE_ENV: z.string().min(1).default("development"),
  PORT: z.coerce.number().int().min(1).max(65_535).default(3001),
  ANKARI_DATABASE_URL: z.string({ error: "is required" }).min(1, "is required"),
  ANKARI_DATABASE_SSL: z.enum(["true", "false"]).default("false"),
  ANKARI_CORS_ORIGINS: z.string().default("http://localhost:3000"),
  ANKARI_WHATSAPP_NUMBER: z
    .string()
    .regex(/^\d{8,15}$/, "must contain only digits (country code included)")
    .default(DEFAULT_WHATSAPP_NUMBER),
  // Order requests allowed per IP per minute on POST /api/orders.
  ANKARI_ORDERS_RATE_LIMIT: z.coerce.number().int().min(1).default(5),
  // Login attempts allowed per IP per minute on POST /api/admin/auth/login.
  ANKARI_LOGIN_RATE_LIMIT: z.coerce.number().int().min(1).default(5),
  ANKARI_ADMIN_EMAIL: z
    .string({ error: "is required" })
    .trim()
    .toLowerCase()
    .pipe(z.email("must be a valid e-mail address")),
  // Full PHC string (version, parameters, salt, 32-byte digest): a truncated hash
  // must fail at startup instead of silently rejecting every login.
  ANKARI_ADMIN_PASSWORD_HASH: z
    .string({ error: "is required" })
    .trim()
    .regex(
      /^\$argon2id\$v=19\$m=\d+,t=\d+,p=\d+\$[A-Za-z0-9+/]{11,}\$[A-Za-z0-9+/]{43,}$/,
      "must be a complete argon2id hash (create it with the hash-password script)",
    ),
  ANKARI_AUTH_SECRET: z
    .string({ error: "is required" })
    .min(32, "must have at least 32 characters"),
  // Shared with the Next.js BFF: lets the login throttle trust its forwarded client IP.
  ANKARI_BFF_SECRET: z
    .string()
    .min(32, "must have at least 32 characters")
    .optional(),
  ANKARI_AUTH_TTL_HOURS: z.coerce.number().int().min(1).max(168).default(8),
  ANKARI_CLOUDINARY_CLOUD_NAME: optionalText,
  ANKARI_CLOUDINARY_API_KEY: optionalText,
  ANKARI_CLOUDINARY_API_SECRET: optionalText,
});

const validatedSchema = rawSchema.superRefine((raw, ctx) => {
  const provided = CLOUDINARY_VARIABLES.filter(([name]) => raw[name]);
  if (
    provided.length === 0 ||
    provided.length === CLOUDINARY_VARIABLES.length
  ) {
    return;
  }
  for (const [name] of CLOUDINARY_VARIABLES) {
    if (!raw[name]) {
      ctx.addIssue({
        code: "custom",
        path: [name],
        message: "all three ANKARI_CLOUDINARY_* variables must be set together",
      });
    }
  }
});

export const appConfigSchema = validatedSchema.transform((raw) => ({
  nodeEnv: raw.NODE_ENV,
  port: raw.PORT,
  databaseUrl: raw.ANKARI_DATABASE_URL,
  databaseSsl: raw.ANKARI_DATABASE_SSL === "true",
  corsOrigins: raw.ANKARI_CORS_ORIGINS.split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0),
  whatsappNumber: raw.ANKARI_WHATSAPP_NUMBER,
  ordersRateLimit: raw.ANKARI_ORDERS_RATE_LIMIT,
  loginRateLimit: raw.ANKARI_LOGIN_RATE_LIMIT,
  bffSecret: raw.ANKARI_BFF_SECRET ?? null,
  admin: {
    email: raw.ANKARI_ADMIN_EMAIL,
    passwordHash: raw.ANKARI_ADMIN_PASSWORD_HASH,
    authSecret: raw.ANKARI_AUTH_SECRET,
    tokenTtlHours: raw.ANKARI_AUTH_TTL_HOURS,
  },
  cloudinary:
    raw.ANKARI_CLOUDINARY_CLOUD_NAME &&
    raw.ANKARI_CLOUDINARY_API_KEY &&
    raw.ANKARI_CLOUDINARY_API_SECRET
      ? {
          cloudName: raw.ANKARI_CLOUDINARY_CLOUD_NAME,
          apiKey: raw.ANKARI_CLOUDINARY_API_KEY,
          apiSecret: raw.ANKARI_CLOUDINARY_API_SECRET,
        }
      : null,
}));

export type AppConfig = z.output<typeof appConfigSchema>;

/** Database settings only: what the migration and seed CLIs need. */
export const databaseConfigSchema = rawSchema
  .pick({ ANKARI_DATABASE_URL: true, ANKARI_DATABASE_SSL: true })
  .transform((raw) => ({
    databaseUrl: raw.ANKARI_DATABASE_URL,
    databaseSsl: raw.ANKARI_DATABASE_SSL === "true",
  }));

export type DatabaseConfig = z.output<typeof databaseConfigSchema>;

/** Environment files in priority order: apps/api first, then the repository root. */
export const ENV_FILE_PATHS: readonly string[] = [".env", "../../.env"];

/** Loads the first environment file found, for CLIs that do not boot Nest. */
export function loadEnvFiles(paths: readonly string[] = ENV_FILE_PATHS): void {
  for (const path of paths) {
    const candidate = resolve(path);
    if (existsSync(candidate)) {
      loadEnvFile(candidate);
      return;
    }
  }
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  return parseEnv(appConfigSchema, env);
}

export function loadDatabaseConfig(
  env: NodeJS.ProcessEnv = process.env,
): DatabaseConfig {
  return parseEnv(databaseConfigSchema, env);
}

function parseEnv<T extends z.ZodType>(
  schema: T,
  env: NodeJS.ProcessEnv,
): z.output<T> {
  const result = schema.safeParse(env);
  if (!result.success) {
    const detail = result.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ");
    throw new Error(`invalid configuration: ${detail}`);
  }
  return result.data;
}
