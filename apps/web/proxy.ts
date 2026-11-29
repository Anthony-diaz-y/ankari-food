import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/admin-cookie";

const LOGIN_PATH = "/admin/login";

// First line of defense for /admin/*: no session cookie, no page. The API
// still validates the token on every call, so a forged cookie only reaches
// an empty shell; real authorization happens server-side in lib/admin-api.ts.
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const hasSession = request.cookies.has(SESSION_COOKIE);

  if (pathname === LOGIN_PATH) {
    const response = NextResponse.next();
    // Drop a cookie the API already rejected (set by lib/admin-api.ts).
    if (hasSession && searchParams.has("expired")) {
      response.cookies.delete(SESSION_COOKIE);
    }
    return response;
  }

  if (!hasSession) {
    return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
