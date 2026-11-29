import { describe, expect, it } from "vitest";
import { loadConfig } from "./app-config";

describe("loadConfig", () => {
  it("applies defaults and splits CORS origins", () => {
    const config = loadConfig({
      ANKARI_DATABASE_URL: "postgresql://localhost/ankari",
      ANKARI_CORS_ORIGINS: "http://a.test, http://b.test ,",
    });
    expect(config.port).toBe(3001);
    expect(config.whatsappNumber).toBe("51940343901");
    expect(config.corsOrigins).toEqual(["http://a.test", "http://b.test"]);
    expect(config.databaseSsl).toBe(false);
    expect(config.ordersRateLimit).toBe(5);
  });

  it("accepts any non-empty NODE_ENV, such as staging", () => {
    const config = loadConfig({
      NODE_ENV: "staging",
      ANKARI_DATABASE_URL: "postgresql://localhost/ankari",
    });
    expect(config.nodeEnv).toBe("staging");
  });

  it("requires the database URL", () => {
    expect(() => loadConfig({})).toThrow(/ANKARI_DATABASE_URL: is required/);
  });

  it("rejects a malformed WhatsApp number", () => {
    expect(() =>
      loadConfig({
        ANKARI_DATABASE_URL: "postgresql://localhost/ankari",
        ANKARI_WHATSAPP_NUMBER: "+51 940",
      }),
    ).toThrow(/ANKARI_WHATSAPP_NUMBER/);
  });
});
