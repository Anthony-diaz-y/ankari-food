import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

const claimsSchema = z.strictObject({
  sub: z.literal("admin"),
  email: z.string().min(1),
  iat: z.number().int(),
  exp: z.number().int(),
});

/** Unpadded base64url only: one canonical encoding per token. */
const BASE64URL = /^[A-Za-z0-9_-]+$/;

export type SessionClaims = z.infer<typeof claimsSchema>;

function signature(payload: string, secret: string): Buffer {
  return createHmac("sha256", secret).update(payload).digest();
}

/** Signs `{ sub, email, iat, exp }` as `<base64url payload>.<base64url HMAC-SHA256>`. */
export function signSession(
  claims: { email: string },
  secret: string,
  ttlSeconds: number,
  now: number = Date.now(),
): { token: string; expiresAt: Date } {
  const iat = Math.floor(now / 1000);
  const exp = iat + ttlSeconds;
  const body: SessionClaims = { sub: "admin", email: claims.email, iat, exp };
  const payload = Buffer.from(JSON.stringify(body)).toString("base64url");
  return {
    token: `${payload}.${signature(payload, secret).toString("base64url")}`,
    expiresAt: new Date(exp * 1000),
  };
}

/** Returns the claims of a well-formed, correctly signed, unexpired token; otherwise null. */
export function verifySession(
  token: string,
  secret: string,
  now: number = Date.now(),
): SessionClaims | null {
  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }
  const [payload, provided] = parts as [string, string];
  if (!BASE64URL.test(payload) || !BASE64URL.test(provided)) {
    return null;
  }
  const expected = signature(payload, secret);
  const actual = Buffer.from(provided, "base64url");
  if (
    actual.toString("base64url") !== provided ||
    actual.length !== expected.length ||
    !timingSafeEqual(actual, expected)
  ) {
    return null;
  }
  try {
    const parsed = claimsSchema.safeParse(
      JSON.parse(Buffer.from(payload, "base64url").toString("utf8")),
    );
    if (!parsed.success || parsed.data.exp * 1000 <= now) {
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}
