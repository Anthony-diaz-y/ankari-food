import { createHash, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";

export const BFF_KEY_HEADER = "x-ankari-bff-key";
export const CLIENT_IP_HEADER = "x-ankari-client-ip";

type TrackedRequest = {
  ip?: string;
  headers: Record<string, string | string[] | undefined>;
};

function header(req: TrackedRequest, name: string): string | undefined {
  const value = req.headers[name];
  return Array.isArray(value) ? value[0] : value;
}

function sameSecret(provided: string, expected: string): boolean {
  const a = createHash("sha256").update(provided).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

/**
 * Throttle key for the admin login. The Next.js BFF calls the API from its own
 * egress IP, so it forwards the real client IP; that value is trusted only
 * together with the shared BFF secret, otherwise anyone could pick their bucket.
 */
export function loginTracker(
  req: TrackedRequest,
  bffSecret: string | null,
): string {
  const fallback = req.ip ?? "unknown";
  if (!bffSecret) {
    return fallback;
  }
  const key = header(req, BFF_KEY_HEADER);
  const clientIp = header(req, CLIENT_IP_HEADER)?.trim();
  if (
    !key ||
    !clientIp ||
    !sameSecret(key, bffSecret) ||
    isIP(clientIp) === 0
  ) {
    return fallback;
  }
  return clientIp;
}
