import { NextResponse } from "next/server";
import prisma from "@/lib/dbconnect";
import { signAuthToken, verifyPassword } from "@/lib/auth";
import { setAuthCookie } from "@/lib/auth-cookie";
import type { RoleName } from "@/lib/roles";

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

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
    include: { role: true },
  });

  if (!user || !user.isActive || !(await verifyPassword(password, user.password))) {
    return Response.json({ message: "Invalid email or password." }, { status: 401 });
  }

  const token = await signAuthToken({
    sub: user.id,
    email: user.email,
    role: user.role.name as RoleName,
  });

  const response = NextResponse.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role.name },
  });

  return setAuthCookie(response, token);
}
