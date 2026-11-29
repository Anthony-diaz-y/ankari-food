import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { signSession, verifySession } from "./session-token";

const SECRET = "a".repeat(32);
const NOW = 1_800_000_000_000;

function sign(overrides: { email?: string; ttl?: number } = {}) {
  return signSession(
    { email: overrides.email ?? "admin@ankari.test" },
    SECRET,
    overrides.ttl ?? 3600,
    NOW,
  );
}

function tamper(part: string): string {
  const last = part.at(-1) === "A" ? "B" : "A";
  return part.slice(0, -1) + last;
}

describe("session token", () => {
  it("round-trips the claims and reports the expiry", () => {
    const { token, expiresAt } = sign();
    expect(expiresAt.getTime()).toBe(NOW + 3_600_000);
    expect(verifySession(token, SECRET, NOW + 1000)).toEqual({
      sub: "admin",
      email: "admin@ankari.test",
      iat: NOW / 1000,
      exp: NOW / 1000 + 3600,
    });
  });

  it("rejects a tampered payload", () => {
    const [payload, signature] = sign().token.split(".");
    const forged = Buffer.from(
      JSON.stringify({
        sub: "admin",
        email: "evil@ankari.test",
        iat: NOW / 1000,
        exp: NOW / 1000 + 999_999,
      }),
    ).toString("base64url");
    expect(verifySession(`${forged}.${signature}`, SECRET, NOW)).toBeNull();
    expect(
      verifySession(`${tamper(payload as string)}.${signature}`, SECRET, NOW),
    ).toBeNull();
  });

  it("rejects a tampered signature", () => {
    const [payload, signature] = sign().token.split(".");
    expect(
      verifySession(`${payload}.${tamper(signature as string)}`, SECRET, NOW),
    ).toBeNull();
  });

  it("rejects an expired token, including at the exact expiry instant", () => {
    const { token } = sign({ ttl: 60 });
    expect(verifySession(token, SECRET, NOW + 59_000)).not.toBeNull();
    expect(verifySession(token, SECRET, NOW + 60_000)).toBeNull();
    expect(verifySession(token, SECRET, NOW + 61_000)).toBeNull();
  });

  it("rejects a token signed with another secret", () => {
    expect(verifySession(sign().token, "b".repeat(32), NOW)).toBeNull();
  });

  it.each([
    "",
    "abc",
    "a.b.c",
    ".",
    "a.",
    ".b",
    "not-base64!.also-not!",
    "\u0000.\u0000",
  ])("rejects the malformed token %j", (token) => {
    expect(verifySession(token, SECRET, NOW)).toBeNull();
  });

  it("rejects a correctly signed payload with the wrong claims", () => {
    // Signed by us, so only the claim checks can reject it.
    const { token } = signSession(
      { email: "admin@ankari.test" },
      SECRET,
      3600,
      NOW,
    );
    const [payload] = token.split(".");
    const claims = JSON.parse(
      Buffer.from(payload as string, "base64url").toString(),
    );
    expect(claims.sub).toBe("admin");
    expect(
      verifySession(signRaw({ ...claims, sub: "root" }, SECRET), SECRET, NOW),
    ).toBeNull();
    expect(
      verifySession(
        signRaw({ sub: "admin", exp: claims.exp }, SECRET),
        SECRET,
        NOW,
      ),
    ).toBeNull();
  });
});

function signRaw(claims: unknown, secret: string): string {
  const payload = Buffer.from(JSON.stringify(claims)).toString("base64url");
  const signature = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

describe("session token strict encoding", () => {
  function forge(claims: Record<string, unknown>): string {
    const payload = Buffer.from(JSON.stringify(claims)).toString("base64url");
    const mac = createHmac("sha256", SECRET)
      .update(payload)
      .digest("base64url");
    return `${payload}.${mac}`;
  }

  const valid = () => sign().token;

  it.each([
    ["padded signature", (t: string) => `${t}=`],
    ["junk suffix", (t: string) => `${t}!!`],
    [
      "standard base64 signature",
      (t: string) => {
        const [payload, mac] = t.split(".") as [string, string];
        const std = Buffer.from(mac, "base64url").toString("base64");
        return `${payload}.${std === mac ? `${std}+` : std}`;
      },
    ],
  ])("rejects a %s", (_case, mutate) => {
    expect(verifySession(mutate(valid()), SECRET, NOW)).toBeNull();
  });

  it("rejects a correctly signed token with a non-integer exp", () => {
    const iat = Math.floor(NOW / 1000);
    const token = forge({ sub: "admin", email: "a@b.c", iat, exp: iat + 1.5 });
    expect(verifySession(token, SECRET, NOW)).toBeNull();
  });

  it("rejects a correctly signed token with extra claims", () => {
    const iat = Math.floor(NOW / 1000);
    const token = forge({
      sub: "admin",
      email: "a@b.c",
      iat,
      exp: iat + 60,
      role: "owner",
    });
    expect(verifySession(token, SECRET, NOW)).toBeNull();
  });
});
