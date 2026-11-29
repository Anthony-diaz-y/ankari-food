import { Client } from "pg";
import { loadConfig } from "../src/common/config/app-config";
import { createDataSource } from "../src/common/database/data-source";
import {
  TEST_ADMIN_EMAIL,
  TEST_ADMIN_PASSWORD_HASH,
  TEST_AUTH_SECRET,
} from "./admin-fixtures";
import { dbTestsEnabled, resolveTestDatabaseUrl } from "./database-url";

/** With ANKARI_DB_TESTS=1: resets the *_test database schema and applies the migrations. */
export async function setup(): Promise<void> {
  if (!dbTestsEnabled()) {
    return;
  }
  const url = resolveTestDatabaseUrl();
  if (!url) {
    throw new Error("set ANKARI_TEST_DATABASE_URL to run test:db");
  }

  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    await client.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public");
  } finally {
    await client.end();
  }

  const dataSource = createDataSource(
    loadConfig({
      ...process.env,
      ANKARI_DATABASE_URL: url,
      ANKARI_ADMIN_EMAIL: TEST_ADMIN_EMAIL,
      ANKARI_ADMIN_PASSWORD_HASH: TEST_ADMIN_PASSWORD_HASH,
      ANKARI_AUTH_SECRET: TEST_AUTH_SECRET,
    }),
  );
  await dataSource.initialize();
  try {
    await dataSource.runMigrations({ transaction: "all" });
  } finally {
    await dataSource.destroy();
  }
}
