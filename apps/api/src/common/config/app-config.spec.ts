import { describe, expect, it } from "vitest";
import {
  TEST_ADMIN_EMAIL,
  TEST_ADMIN_PASSWORD_HASH,
  TEST_AUTH_SECRET,
} from "../../../test/admin-fixtures";
import { loadConfig, loadDatabaseConfig } from "./app-config";

describe("loadDatabaseConfig", () => {
  it("needs only the database settings, so migrations run without admin secrets", () => {
    expect(
      loadDatabaseConfig({
        ANKARI_DATABASE_URL: "postgresql://localhost/ankari",
        ANKARI_DATABASE_SSL: "true",
      }),
    ).toEqual({
      databaseUrl: "postgresql://localhost/ankari",
      databaseSsl: true,
    });
  });

  it("still requires the database URL", () => {
    expect(() => loadDatabaseConfig({})).toThrow(
      /ANKARI_DATABASE_URL: is required/,
    );
  });
});

const base = {
  ANKARI_DATABASE_URL: "postgresql://localhost/ankari",
  ANKARI_ADMIN_EMAIL: TEST_ADMIN_EMAIL,
  ANKARI_ADMIN_PASSWORD_HASH: TEST_ADMIN_PASSWORD_HASH,
  ANKARI_AUTH_SECRET: TEST_AUTH_SECRET,
};

const cloudinary = {
  ANKARI_CLOUDINARY_CLOUD_NAME: "demo",
  ANKARI_CLOUDINARY_API_KEY: "key",
  ANKARI_CLOUDINARY_API_SECRET: "secret",
};

describe("loadConfig", () => {
  it("applies defaults and splits CORS origins", () => {
    const config = loadConfig({
      ...base,
      ANKARI_CORS_ORIGINS: "http://a.test, http://b.test ,",
    });
    expect(config.port).toBe(3001);
    expect(config.whatsappNumber).toBe("51940343901");
    expect(config.corsOrigins).toEqual(["http://a.test", "http://b.test"]);
    expect(config.databaseSsl).toBe(false);
    expect(config.ordersRateLimit).toBe(5);
    expect(config.loginRateLimit).toBe(5);
  });

  it("accepts any non-empty NODE_ENV, such as staging", () => {
    const config = loadConfig({ ...base, NODE_ENV: "staging" });
    expect(config.nodeEnv).toBe("staging");
  });

  it("requires the database URL", () => {
    expect(() => loadConfig({})).toThrow(/ANKARI_DATABASE_URL: is required/);
  });

  it("rejects a malformed WhatsApp number", () => {
    expect(() =>
      loadConfig({ ...base, ANKARI_WHATSAPP_NUMBER: "+51 940" }),
    ).toThrow(/ANKARI_WHATSAPP_NUMBER/);
  });

  describe("admin", () => {
    it("reads the admin credentials with an 8 hour default session", () => {
      const config = loadConfig({
        ...base,
        ANKARI_ADMIN_EMAIL: "  Admin@Ankari.Test ",
      });
      expect(config.admin).toEqual({
        email: "admin@ankari.test",
        passwordHash: TEST_ADMIN_PASSWORD_HASH,
        authSecret: TEST_AUTH_SECRET,
        tokenTtlHours: 8,
      });
    });

    it("accepts a custom session length", () => {
      expect(
        loadConfig({ ...base, ANKARI_AUTH_TTL_HOURS: "2" }).admin.tokenTtlHours,
      ).toBe(2);
    });

    it.each([
      ["ANKARI_ADMIN_EMAIL"],
      ["ANKARI_ADMIN_PASSWORD_HASH"],
      ["ANKARI_AUTH_SECRET"],
    ])("requires %s", (name) => {
      const env: Record<string, string> = { ...base };
      delete env[name];
      expect(() => loadConfig(env)).toThrow(new RegExp(`${name}: is required`));
    });

    it("rejects a malformed e-mail", () => {
      expect(() =>
        loadConfig({ ...base, ANKARI_ADMIN_EMAIL: "not-an-email" }),
      ).toThrow(/ANKARI_ADMIN_EMAIL/);
    });

    it("rejects a password hash that is not argon2id", () => {
      expect(() =>
        loadConfig({ ...base, ANKARI_ADMIN_PASSWORD_HASH: "plain-password" }),
      ).toThrow(/ANKARI_ADMIN_PASSWORD_HASH/);
      expect(() =>
        loadConfig({
          ...base,
          ANKARI_ADMIN_PASSWORD_HASH: "$argon2i$v=19$m=65536,t=3,p=4$aa$bb",
        }),
      ).toThrow(/ANKARI_ADMIN_PASSWORD_HASH/);
    });

    it.each([
      ["no parameters", "$argon2id$not-a-hash"],
      ["truncated digest", TEST_ADMIN_PASSWORD_HASH.slice(0, -20)],
      ["missing digest", TEST_ADMIN_PASSWORD_HASH.replace(/\$[^$]+$/, "")],
    ])("rejects a malformed argon2id hash (%s)", (_case, hash) => {
      expect(() =>
        loadConfig({ ...base, ANKARI_ADMIN_PASSWORD_HASH: hash }),
      ).toThrow(/ANKARI_ADMIN_PASSWORD_HASH/);
    });

    it("rejects an auth secret shorter than 32 characters", () => {
      expect(() =>
        loadConfig({ ...base, ANKARI_AUTH_SECRET: "x".repeat(31) }),
      ).toThrow(/ANKARI_AUTH_SECRET/);
    });

    it.each(["0", "-1", "abc", "1.5", "999"])(
      "rejects ANKARI_AUTH_TTL_HOURS=%s",
      (value) => {
        expect(() =>
          loadConfig({ ...base, ANKARI_AUTH_TTL_HOURS: value }),
        ).toThrow(/ANKARI_AUTH_TTL_HOURS/);
      },
    );
  });

  describe("cloudinary", () => {
    it("is null when no variable is set (empty values count as unset)", () => {
      expect(loadConfig(base).cloudinary).toBeNull();
      expect(
        loadConfig({
          ...base,
          ANKARI_CLOUDINARY_CLOUD_NAME: "",
          ANKARI_CLOUDINARY_API_KEY: " ",
        }).cloudinary,
      ).toBeNull();
    });

    it("is configured when all three are set", () => {
      expect(loadConfig({ ...base, ...cloudinary }).cloudinary).toEqual({
        cloudName: "demo",
        apiKey: "key",
        apiSecret: "secret",
      });
    });

    it.each(Object.keys(cloudinary))(
      "rejects a partial configuration missing %s",
      (missing) => {
        const env: Record<string, string> = { ...base, ...cloudinary };
        delete env[missing];
        expect(() => loadConfig(env)).toThrow(
          new RegExp(`${missing}: .*all three`),
        );
      },
    );
  });
});
