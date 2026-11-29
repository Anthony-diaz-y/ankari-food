/** Name of the httpOnly cookie holding the admin bearer token (web domain). */
export const SESSION_COOKIE = "ankari_admin_session";

export type SessionCookieOptions = {
  httpOnly: true;
  secure: boolean;
  sameSite: "lax";
  path: "/";
  maxAge: number;
};

/** Cookie lives until the API token expires; never negative. */
export function sessionCookieOptions(
  expiresAt: string,
  now: number = Date.now(),
  production: boolean = process.env.NODE_ENV === "production",
): SessionCookieOptions {
  const remaining = Math.floor((Date.parse(expiresAt) - now) / 1000);
  return {
    httpOnly: true,
    secure: production,
    sameSite: "lax",
    path: "/",
    maxAge: Number.isFinite(remaining) ? Math.max(0, remaining) : 0,
  };
}
