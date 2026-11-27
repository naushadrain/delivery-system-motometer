import { NextResponse } from "next/server";
import prisma from "@/lib/dbconnect";
import { signAuthToken, verifyPassword } from "@/lib/auth";
import { setAuthCookie } from "@/lib/auth-cookie";
import type { RoleName } from "@/lib/roles";
import { VendorStatus } from "@/lib/generated/prisma/client";

export const runtime = "nodejs";

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Log in
 *     description: Verifies credentials and returns a JWT bearer token.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string, format: password }
 *     responses:
 *       200: { description: Login successful, returns token + user }
 *       400: { description: Missing email or password }
 *       401: { description: Invalid email or password }
 *       403: { description: Vendor account is awaiting approval or inactive }
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  if (!body || typeof body !== "object") {
    return Response.json({ message: "Invalid request body." }, { status: 400 });
  }

  const { email, password } = body as Record<string, unknown>;

  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return Response.json({ message: "email and password are required." }, { status: 400 });
  }

  let user;
  try {
    user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      include: { role: true, vendor: { select: { status: true } } },
    });
  } catch (error) {
    // Keep connection details out of the HTTP response; Vercel captures this
    // log with the underlying Prisma/Postgres error for operators to inspect.
    console.error("Login database lookup failed:", error);
    return Response.json(
      { message: "Login is temporarily unavailable. Please try again shortly." },
      { status: 503 },
    );
  }

  if (!user || !user.isActive || user.deletedAt || !(await verifyPassword(password, user.password))) {
    return Response.json({ message: "Invalid email or password." }, { status: 401 });
  }

  if (user.role.name === "VENDOR" && user.vendor?.status !== VendorStatus.ACTIVE) {
    const pending = user.vendor?.status === VendorStatus.PENDING;
    return Response.json({
      code: pending ? "VENDOR_APPROVAL_PENDING" : "VENDOR_ACCOUNT_INACTIVE",
      message: pending
        ? "Your vendor registration is awaiting super-admin approval. You can sign in once it’s approved."
        : "Your vendor account is inactive. Contact support for help.",
    }, { status: 403 });
  }

  let token: string;
  try {
    token = await signAuthToken({
      sub: user.id,
      email: user.email,
      role: user.role.name as RoleName,
      sessionVersion: user.sessionVersion,
    });
  } catch (error) {
    console.error("Login token signing failed:", error);
    return Response.json(
      { message: "Login is temporarily unavailable. Please try again shortly." },
      { status: 503 },
    );
  }

  const response = NextResponse.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role.name },
  });

  return setAuthCookie(response, token);
}
