import prisma from "@/lib/dbconnect";
import { AuthError, requireAuth } from "@/lib/auth";

export const runtime = "nodejs";

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Get the current authenticated user
 *     description: Returns the caller's profile, role and the role's permission list.
 *     tags: [Auth]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Current user, role and permissions }
 *       401: { description: Missing or invalid token }
 *       404: { description: User not found }
 */
export async function GET(request: Request) {
  try {
    const auth = await requireAuth(request);

    const user = await prisma.user.findUnique({
      where: { id: auth.sub },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        role: {
          select: {
            name: true,
            description: true,
            permissions: {
              select: { permission: { select: { name: true } } },
            },
          },
        },
      },
    });

    if (!user) {
      return Response.json({ message: "User not found." }, { status: 404 });
    }

    const { role, ...rest } = user;

    return Response.json({
      user: {
        ...rest,
        role: role.name,
        roleDescription: role.description,
        permissions: role.permissions.map((p) => p.permission.name),
      },
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return Response.json({ message: error.message }, { status: error.status });
    }
    throw error;
  }
}
