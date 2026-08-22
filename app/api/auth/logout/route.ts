import { NextResponse } from "next/server";
import { clearAuthCookie } from "@/lib/auth-cookie";

export const runtime = "nodejs";

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Log out
 *     description: Clears the session cookie used for server-side page protection.
 *     tags: [Auth]
 *     responses:
 *       200: { description: Logged out }
 */
export async function POST() {
  const response = NextResponse.json({ message: "Logged out." });
  return clearAuthCookie(response);
}
