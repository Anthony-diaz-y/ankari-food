import { describe, expect, it } from "vitest";
import { dbTestsEnabled, resolveTestDatabaseUrl } from "./database-url";

describe("resolveTestDatabaseUrl", () => {
  it("returns undefined when not configured", () => {
    expect(resolveTestDatabaseUrl({})).toBeUndefined();
  });

  it("accepts a *_test database", () => {
    const url = "postgresql://u:p@localhost:5432/ankari_test";
    expect(resolveTestDatabaseUrl({ ANKARI_TEST_DATABASE_URL: url })).toBe(url);
  });

  it("refuses a database that is not a test database", () => {
    expect(() =>
      resolveTestDatabaseUrl({
        ANKARI_TEST_DATABASE_URL: "postgresql://u:p@localhost:5432/ankari",
      }),
    ).toThrow(/_test/);
  });
});

describe("dbTestsEnabled", () => {
  it("is on only with ANKARI_DB_TESTS=1", () => {
    expect(dbTestsEnabled({ ANKARI_DB_TESTS: "1" })).toBe(true);
    expect(dbTestsEnabled({})).toBe(false);
  });
});
