import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { AUTH_COOKIE_NAME } from "@/lib/auth-constants";

// Kept dependency-free (no lib/auth.ts, no Prisma) since Proxy runs on every
// matched request and shouldn't touch the database — this intentionally
// duplicates the small bit of JWT-verification logic from lib/auth.ts.
const JWT_SECRET = process.env.JWT_SECRET;
const secretKey = JWT_SECRET ? new TextEncoder().encode(JWT_SECRET) : null;

// The (dashboard) route group has no shared URL prefix — each of these is a
// top-level path — so they're listed individually. (vendor) does share the
// "/vendor" prefix since that's a real folder inside the group.
const SUPER_ADMIN_PATHS = [
  "/dashboard",
  "/vendors",
  "/riders",
  "/vehicles",
  "/products",
  "/orders",
  "/deliveries",
  "/customers",
  "/notifications",
  "/reports",
  "/settings",
];

const VENDOR_PORTAL_ROLES = ["VENDOR", "RIDER", "CUSTOMER"];

function matchesProtectedPath(pathname: string) {
  if (pathname === "/vendor/orders" || pathname.startsWith("/vendor/orders/")) {
    return { roles: ["VENDOR"] };
  }

  if (pathname === "/vendor/products" || pathname.startsWith("/vendor/products/")) {
    return { roles: ["VENDOR"] };
  }

  if (pathname === "/vendor" || pathname.startsWith("/vendor/")) {
    return { roles: VENDOR_PORTAL_ROLES };
  }

  const isSuperAdminPath = SUPER_ADMIN_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  if (isSuperAdminPath) {
    return { roles: ["SUPER_ADMIN"] };
  }

  return null;
}

export async function proxy(request: NextRequest) {
  const match = matchesProtectedPath(request.nextUrl.pathname);
  if (!match || !secretKey) return NextResponse.next();

  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    const { payload } = await jwtVerify(token, secretKey);
    const role = payload.role as string;

    if (!match.roles.includes(role)) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  } catch {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/vendors/:path*",
    "/riders/:path*",
    "/vehicles/:path*",
    "/products/:path*",
    "/orders/:path*",
    "/deliveries/:path*",
    "/customers/:path*",
    "/notifications/:path*",
    "/reports/:path*",
    "/settings/:path*",
    "/vendor/:path*",
  ],
};
