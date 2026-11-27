import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

/**
 * Optimistic gate for the admin pages. Every admin page, server action and
 * API route still verifies the session itself (see lib/auth.ts).
 *
 * /api/admin/* is deliberately NOT matched: those routes check the session
 * themselves, and running proxy on them would make Next.js buffer every
 * upload in memory a second time (capped at proxyClientMaxBodySize).
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const signedIn = Boolean(await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value));
  const isLogin = pathname === "/admin/login";

  if (isLogin) {
    return signedIn ? NextResponse.redirect(new URL("/admin", request.url)) : NextResponse.next();
  }
  if (!signedIn) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  const res = NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
