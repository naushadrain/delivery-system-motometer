import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import prisma from "@/lib/dbconnect";
import type { RoleName } from "@/lib/roles";
import { AUTH_COOKIE_NAME } from "@/lib/auth-constants";

const JWT_SECRET = process.env.JWT_SECRET;

function getSecretKey() {
  if (!JWT_SECRET) {
    throw new Error("Missing JWT_SECRET environment variable.");
  }

  return new TextEncoder().encode(JWT_SECRET);
}

const TOKEN_TTL = "7d";

export type AuthTokenPayload = {
  sub: string;
  email: string;
  role: RoleName;
  sessionVersion?: number;
};

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function signAuthToken(payload: AuthTokenPayload) {
  return new SignJWT({ email: payload.email, role: payload.role, sessionVersion: payload.sessionVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(TOKEN_TTL)
    .sign(getSecretKey());
}

export async function verifyAuthToken(token: string): Promise<AuthTokenPayload> {
  const { payload } = await jwtVerify(token, getSecretKey()).catch(() => {
    throw new AuthError("Invalid or expired token.");
  });

  const sessionVersion = typeof payload.sessionVersion === "number" ? payload.sessionVersion : 0;
  if (payload.role === "VENDOR") {
    if (!payload.sub) throw new AuthError("Invalid vendor session.");
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        isActive: true,
        deletedAt: true,
        sessionVersion: true,
        role: { select: { name: true } },
        vendor: { select: { status: true } },
      },
    });
    if (!user?.isActive || user.deletedAt || user.sessionVersion !== sessionVersion || user.role.name !== "VENDOR" || user.vendor?.status !== "ACTIVE") {
      throw new AuthError("Vendor session has expired.");
    }
  }

  return {
    sub: payload.sub as string,
    email: payload.email as string,
    role: payload.role as RoleName,
    sessionVersion,
  };
}

export function getBearerToken(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) return null;
  return header.slice("Bearer ".length).trim() || null;
}

/** Same-origin browser requests may use the httpOnly session cookie instead of localStorage. */
function getSessionCookieToken(request: Request): string | null {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return null;
  const cookie = cookieHeader.split(";").map((value) => value.trim()).find((value) => value.startsWith(`${AUTH_COOKIE_NAME}=`));
  return cookie?.slice(AUTH_COOKIE_NAME.length + 1) || null;
}

export class AuthError extends Error {
  status: number;

  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export async function requireAuth(request: Request): Promise<AuthTokenPayload> {
  const token = getBearerToken(request) ?? getSessionCookieToken(request);
  if (!token) throw new AuthError("Missing or invalid Authorization header.");

  return verifyAuthToken(token);
}

export async function requireRole(
  request: Request,
  allowedRoles: RoleName[],
): Promise<AuthTokenPayload> {
  const auth = await requireAuth(request);

  if (!allowedRoles.includes(auth.role)) {
    throw new AuthError("You do not have permission to perform this action.", 403);
  }

  return auth;
}

/**
 * Checks a specific `resource:action` permission via the role_permissions
 * table, for authorization finer-grained than the four top-level roles.
 */
export async function requirePermission(
  request: Request,
  permissionName: string,
): Promise<AuthTokenPayload> {
  const auth = await requireAuth(request);

  const grant = await prisma.rolePermission.findFirst({
    where: {
      permission: { name: permissionName },
      role: { name: auth.role },
    },
  });

  if (!grant) {
    throw new AuthError("You do not have permission to perform this action.", 403);
  }

  return auth;
}
