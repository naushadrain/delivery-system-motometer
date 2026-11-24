import prisma from "@/lib/dbconnect";
import { AuthError, requireRole } from "@/lib/auth";
import { vendorStatusSchema } from "@/lib/validations/vendor";
import { withVendorFileReadUrls } from "@/lib/wasabi";

export const runtime = "nodejs";

/**
 * @swagger
 * /api/vendors/{id}:
 *   get:
 *     summary: Get one vendor
 *     description: Super admin only. Returns a single vendor with its documents and account info.
 *     tags: [Vendors]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: The vendor }
 *       401: { description: Missing or invalid token }
 *       403: { description: Caller is not a super admin }
 *       404: { description: Vendor not found }
 *   patch:
 *     summary: Update a vendor's status
 *     description: Super admin only. Approve, suspend or reject a vendor.
 *     tags: [Vendors]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [PENDING, ACTIVE, SUSPENDED, REJECTED] }
 *     responses:
 *       200: { description: Updated vendor }
 *       400: { description: Invalid status }
 *       401: { description: Missing or invalid token }
 *       403: { description: Caller is not a super admin }
 *       404: { description: Vendor not found }
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(request, ["SUPER_ADMIN"]);
  } catch (error) {
    if (error instanceof AuthError) {
      return Response.json({ message: error.message }, { status: error.status });
    }
    throw error;
  }

  const { id } = await params;

  const vendor = await prisma.vendor.findUnique({
    where: { id },
    include: {
      documents: true,
      user: { select: { id: true, name: true, email: true, isActive: true, createdAt: true } },
      createdBy: { select: { id: true, name: true, email: true } },
    },
  });

  if (!vendor) {
    return Response.json({ message: "Vendor not found." }, { status: 404 });
  }

  return Response.json({ vendor: await withVendorFileReadUrls(vendor) });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(request, ["SUPER_ADMIN"]);
  } catch (error) {
    if (error instanceof AuthError) {
      return Response.json({ message: error.message }, { status: error.status });
    }
    throw error;
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);

  const statusResult = vendorStatusSchema.safeParse(body?.status);
  if (!statusResult.success) {
    return Response.json(
      { message: "status must be one of PENDING, ACTIVE, SUSPENDED, REJECTED." },
      { status: 400 },
    );
  }

  const existing = await prisma.vendor.findUnique({ where: { id } });
  if (!existing) {
    return Response.json({ message: "Vendor not found." }, { status: 404 });
  }

  const vendor = await prisma.vendor.update({
    where: { id },
    data: { status: statusResult.data },
    include: {
      documents: true,
      user: { select: { id: true, name: true, email: true, isActive: true, createdAt: true } },
      createdBy: { select: { id: true, name: true, email: true } },
    },
  });

  return Response.json({ vendor: await withVendorFileReadUrls(vendor) });
}
