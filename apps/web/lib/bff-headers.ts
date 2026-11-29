/**
 * Headers that let the API throttle admin logins per real client instead of
 * per Vercel egress IP. The API trusts the forwarded IP only together with the
 * shared ANKARI_BFF_SECRET, so both are omitted when the secret is unset.
 */
export function bffLoginHeaders(
  forwardedFor: string | null,
  realIp: string | null,
  secret: string | undefined,
): Record<string, string> {
  if (!secret) return {};
  const clientIp = forwardedFor?.split(",")[0]?.trim() || realIp?.trim() || "";
  if (!clientIp) return {};
  return { "x-ankari-client-ip": clientIp, "x-ankari-bff-key": secret };
}
