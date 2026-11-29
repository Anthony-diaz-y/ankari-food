const FALLBACK_SITE_URL = "http://localhost:3000";

/**
 * Public site URL without a trailing slash. An unset, blank or invalid
 * NEXT_PUBLIC_SITE_URL falls back to localhost instead of crashing metadata.
 */
export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw || !URL.canParse(raw)) return FALLBACK_SITE_URL;
  return raw.replace(/\/+$/, "");
}
