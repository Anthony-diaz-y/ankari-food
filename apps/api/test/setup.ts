import {
  TEST_ADMIN_EMAIL,
  TEST_ADMIN_PASSWORD_HASH,
  TEST_AUTH_SECRET,
} from "./admin-fixtures";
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
process.env.ANKARI_LOGIN_RATE_LIMIT = "1000";
process.env.ANKARI_ADMIN_EMAIL = TEST_ADMIN_EMAIL;
process.env.ANKARI_ADMIN_PASSWORD_HASH = TEST_ADMIN_PASSWORD_HASH;
process.env.ANKARI_AUTH_SECRET = TEST_AUTH_SECRET;
// Cloudinary stays unconfigured by default so the 503 path is covered; suites that need it inject their own config.
delete process.env.ANKARI_CLOUDINARY_CLOUD_NAME;
delete process.env.ANKARI_CLOUDINARY_API_KEY;
delete process.env.ANKARI_CLOUDINARY_API_SECRET;
