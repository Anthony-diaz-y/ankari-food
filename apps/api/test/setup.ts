import {
  resolveTestDatabaseUrl,
  UNCONFIGURED_DATABASE_URL,
} from "./database-url";

process.env.NODE_ENV = "test";
process.env.ANKARI_DATABASE_URL =
  resolveTestDatabaseUrl() ?? UNCONFIGURED_DATABASE_URL;
process.env.ANKARI_CORS_ORIGINS = "http://localhost:3000";
process.env.ANKARI_WHATSAPP_NUMBER = "51940343901";
// High limit so ordinary suites never trip the throttler; its own suite lowers it.
process.env.ANKARI_ORDERS_RATE_LIMIT = "1000";
