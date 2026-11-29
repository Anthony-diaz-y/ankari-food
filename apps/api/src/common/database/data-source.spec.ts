import { describe, expect, it } from "vitest";
import { createDataSource, postgresSsl } from "./data-source";

describe("postgresSsl", () => {
  it("verifies the server certificate when TLS is enabled", () => {
    expect(postgresSsl(true)).toEqual({ rejectUnauthorized: true });
  });

  it("disables TLS when it is off", () => {
    expect(postgresSsl(false)).toBe(false);
  });
});

describe("createDataSource", () => {
  it("uses certificate verification for the CLI connection", () => {
    const dataSource = createDataSource({
      databaseUrl: "postgresql://localhost/ankari",
      databaseSsl: true,
    });
    expect(dataSource.options).toMatchObject({
      ssl: { rejectUnauthorized: true },
    });
  });
});
