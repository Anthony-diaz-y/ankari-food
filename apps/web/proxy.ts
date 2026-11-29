import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/admin-cookie";
import { expiredSessionDecision } from "@/lib/expired-session";

const LOGIN_PATH = "/admin/login";
const ME_TIMEOUT_MS = 5_000;

/** Status of GET /admin/auth/me for this token, or null if the API is unreachable. */
async function sessionStatus(token: string): Promise<number | null> {
  const base = (
    process.env.ANKARI_API_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim()
  )?.replace(/\/+$/, "");
  if (!base) return null;
  try {
    const response = await fetch(`${base}/admin/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(ME_TIMEOUT_MS),
    });
    return response.status;
  } catch {
    return null;
  }
}

// First line of defense for /admin/*: no session cookie, no page. The API
// still validates the token on every call, so a forged cookie only reaches
// an empty shell; real authorization happens server-side in lib/admin-api.ts.
export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const session = request.cookies.get(SESSION_COOKIE)?.value;

  if (pathname === LOGIN_PATH) {
    // lib/admin-api.ts sends a rejected session here; clear the cookie only
    // after the API confirms the rejection (a bare link must not log out).
    if (session && searchParams.has("expired")) {
      const decision = expiredSessionDecision(await sessionStatus(session));
      if (decision === "keep-valid") {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
      const response = NextResponse.next();
      if (decision === "clear") response.cookies.delete(SESSION_COOKIE);
      return response;
    }
    return NextResponse.next();
  }

  if (!session) {
    return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
