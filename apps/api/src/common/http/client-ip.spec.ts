import { describe, expect, it } from "vitest";
import { loginTracker } from "./client-ip";

const SECRET = "b".repeat(32);

function request(headers: Record<string, string>, ip = "10.0.0.1") {
  return { ip, headers };
}

describe("loginTracker", () => {
  it("uses the forwarded client IP when the BFF key matches", () => {
    const req = request({
      "x-ankari-bff-key": SECRET,
      "x-ankari-client-ip": "203.0.113.7",
    });
    expect(loginTracker(req, SECRET)).toBe("203.0.113.7");
  });

  it("keeps separate buckets for different forwarded clients", () => {
    const a = request({
      "x-ankari-bff-key": SECRET,
      "x-ankari-client-ip": "203.0.113.7",
    });
    const b = request({
      "x-ankari-bff-key": SECRET,
      "x-ankari-client-ip": "2001:db8::1",
    });
    expect(loginTracker(a, SECRET)).not.toBe(loginTracker(b, SECRET));
  });

  it("ignores the forwarded IP when the key is missing or wrong", () => {
    expect(
      loginTracker(request({ "x-ankari-client-ip": "203.0.113.7" }), SECRET),
    ).toBe("10.0.0.1");
    expect(
      loginTracker(
        request({
          "x-ankari-bff-key": "c".repeat(32),
          "x-ankari-client-ip": "203.0.113.7",
        }),
        SECRET,
      ),
    ).toBe("10.0.0.1");
  });

  it("ignores the forwarded IP when no BFF secret is configured", () => {
    const req = request({
      "x-ankari-bff-key": SECRET,
      "x-ankari-client-ip": "203.0.113.7",
    });
    expect(loginTracker(req, null)).toBe("10.0.0.1");
  });

  it("falls back to the request IP when the forwarded value is not an IP", () => {
    const req = request({
      "x-ankari-bff-key": SECRET,
      "x-ankari-client-ip": "evil, 1.2.3.4",
    });
    expect(loginTracker(req, SECRET)).toBe("10.0.0.1");
  });
});
