import { describe, expect, it } from "vitest";
import { bffLoginHeaders } from "./bff-headers";

const SECRET = "s".repeat(32);

describe("bffLoginHeaders", () => {
  it("forwards the first x-forwarded-for entry with the BFF key", () => {
    expect(bffLoginHeaders("203.0.113.7, 10.0.0.1", null, SECRET)).toEqual({
      "x-ankari-client-ip": "203.0.113.7",
      "x-ankari-bff-key": SECRET,
    });
  });

  it("falls back to x-real-ip", () => {
    expect(bffLoginHeaders(null, " 2001:db8::1 ", SECRET)).toEqual({
      "x-ankari-client-ip": "2001:db8::1",
      "x-ankari-bff-key": SECRET,
    });
  });

  it("sends nothing when the secret is unset", () => {
    expect(bffLoginHeaders("203.0.113.7", null, undefined)).toEqual({});
    expect(bffLoginHeaders("203.0.113.7", null, "")).toEqual({});
  });

  it("sends nothing when no client IP is known", () => {
    expect(bffLoginHeaders(null, null, SECRET)).toEqual({});
    expect(bffLoginHeaders(" , ", null, SECRET)).toEqual({});
  });
});
