import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { loadEnvFile } from "node:process";
import { z } from "zod";

export const APP_CONFIG = Symbol("APP_CONFIG");

const DEFAULT_WHATSAPP_NUMBER = "51940343901";

const rawSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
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
});

export const appConfigSchema = rawSchema.transform((raw) => ({
  nodeEnv: raw.NODE_ENV,
  port: raw.PORT,
  databaseUrl: raw.ANKARI_DATABASE_URL,
  databaseSsl: raw.ANKARI_DATABASE_SSL === "true",
  corsOrigins: raw.ANKARI_CORS_ORIGINS.split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0),
  whatsappNumber: raw.ANKARI_WHATSAPP_NUMBER,
  ordersRateLimit: raw.ANKARI_ORDERS_RATE_LIMIT,
}));

export type AppConfig = z.output<typeof appConfigSchema>;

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
  const result = appConfigSchema.safeParse(env);
  if (!result.success) {
    const detail = result.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ");
    throw new Error(`invalid configuration: ${detail}`);
  }
  return result.data;
}
