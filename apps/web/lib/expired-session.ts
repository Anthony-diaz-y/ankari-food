export type ExpiredSessionDecision = "clear" | "keep-valid" | "keep";

/**
 * What to do with the session cookie on /admin/login?expired=1, given the
 * status of GET /admin/auth/me (null when the API was unreachable). Only a
 * confirmed 401 clears it, so a crafted link cannot log the admin out.
 */
export function expiredSessionDecision(
  status: number | null,
): ExpiredSessionDecision {
  if (status === 401) return "clear";
  if (status !== null && status >= 200 && status < 300) return "keep-valid";
  return "keep";
}
