import { NextResponse, type NextRequest } from "next/server";

/**
 * Optimistic redirect only (cookie presence). Real session validation happens
 * server-side in every admin page, Server Action, and Route Handler.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    if (!req.cookies.has("mjc_admin_session")) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
