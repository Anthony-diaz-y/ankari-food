import { afterEach, describe, expect, it, vi } from "vitest";
import { siteUrl } from "./site-url";

describe("siteUrl", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("uses NEXT_PUBLIC_SITE_URL without a trailing slash", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://ankari.pe/");
    expect(siteUrl()).toBe("https://ankari.pe");
  });

  it.each([
    ["unset", undefined],
    ["empty", ""],
    ["blank", "   "],
    ["not a URL", "ankari food"],
  ])("falls back to localhost when the variable is %s", (_case, value) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", value);
    expect(siteUrl()).toBe("http://localhost:3000");
  });
});
