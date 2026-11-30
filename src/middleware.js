import { NextResponse } from "next/server";
import { verifySessionToken, SESSION_COOKIE_NAME } from "@/lib/session";

export async function middleware(req) {
  const { pathname } = req.nextUrl;

  // 1. Allow public citizen submissions, setup, map data, and auth endpoints
  const isPublicSubmit = pathname === "/api/requests" && req.method === "POST";
  const isPublicMap = pathname === "/api/map/public" && req.method === "GET";
  const isAuthApi = pathname.startsWith("/api/auth/");
  if (isPublicSubmit || isPublicMap || isAuthApi) {
    return NextResponse.next();
  }

  // 2. Check session cookie
  const sessionCookie = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  let session = null;
  if (sessionCookie) {
    session = await verifySessionToken(sessionCookie);
  }

  // 3. Programmatic HTTP Basic Auth support
  const adminUser = (process.env.ADMIN_USER || "operator").toLowerCase();
  const adminPass = process.env.ADMIN_PASSWORD || "change-me-now";
  const header = req.headers.get("authorization") || "";
  let basicAuthValid = false;
  if (header.startsWith("Basic ")) {
    try {
      const [u, ...p] = atob(header.slice(6)).split(":");
      if (u.toLowerCase() === adminUser && p.join(":") === adminPass) {
        basicAuthValid = true;
      }
    } catch {
      basicAuthValid = false;
    }
  }

  const isAuthenticated = !!session || basicAuthValid;

  // 4. Handle /setup route
  if (pathname === "/setup" || pathname === "/admin/setup") {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
    return NextResponse.next();
  }

  // 5. Handle /login route
  if (pathname === "/login" || pathname === "/admin/login") {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
    return NextResponse.next();
  }

  // 6. If authenticated, allow access to admin routes
  if (isAuthenticated) {
    return NextResponse.next();
  }

  // 7. Unauthenticated handling
  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "Operator authentication required." },
      { status: 401 }
    );
  }

  // Redirect to in-app login page
  const loginUrl = new URL("/login", req.url);
  loginUrl.searchParams.set("from", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/admin/:path*", "/api/:path*", "/login", "/setup"],
};
