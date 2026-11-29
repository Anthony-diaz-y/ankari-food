/** Placeholder used when no test database is configured (unit tests never connect). */
export const UNCONFIGURED_DATABASE_URL =
  "postgresql://localhost:5432/ankari_unconfigured_test";

/** True when the PostgreSQL suites must run (npm script test:db / CI). */
export function dbTestsEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.ANKARI_DB_TESTS === "1";
}

/**
 * Test database URL. The database name must end in "_test" because the suites
 * drop and recreate the schema; this refuses to touch anything else.
 */
export function resolveTestDatabaseUrl(
  env: NodeJS.ProcessEnv = process.env,
): string | undefined {
  const url = env.ANKARI_TEST_DATABASE_URL;
  if (!url) {
    return undefined;
  }
  const name = new URL(url).pathname.replace(/^\//, "");
  if (!/^[a-z0-9_]+_test$/.test(name)) {
    throw new Error(
      "ANKARI_TEST_DATABASE_URL must point to a database whose name ends in _test",
    );
  }
  return url;
}
