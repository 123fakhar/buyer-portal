import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken, getRedirectForRole } from "@/lib/auth";

const publicRoutes = ["/login", "/api/auth/login"];
const buyerRoutes = ["/buyer"];
const adminRoutes = ["/admin"];

const buyerWriteRoutes = ["/api/buyer/verification", "/api/buyer/notifications"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    publicRoutes.some((r) => pathname.startsWith(r)) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon")
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get("session")?.value;
  const session = token ? await verifyToken(token) : null;

  if (!session) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (pathname === "/") {
    return NextResponse.redirect(
      new URL(getRedirectForRole(session.role), request.url)
    );
  }

  if (session.role === "BUYER") {
    if (adminRoutes.some((r) => pathname.startsWith(r))) {
      return NextResponse.redirect(new URL("/buyer/dashboard", request.url));
    }
    if (pathname.startsWith("/api/admin")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  if (session.role === "ADMIN") {
    if (buyerRoutes.some((r) => pathname.startsWith(r))) {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }
    if (pathname.startsWith("/api/buyer")) {
      return NextResponse.next();
    }
  }

  if (
    pathname.startsWith("/api/buyer") &&
    session.role === "BUYER" &&
    !["GET", "HEAD", "OPTIONS"].includes(request.method) &&
    !buyerWriteRoutes.some((r) => pathname.startsWith(r))
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
