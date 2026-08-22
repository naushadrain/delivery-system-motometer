import prisma from "@/lib/dbconnect";
import { AuthError, requireRole } from "@/lib/auth";
import { splitFormData } from "@/lib/form-data";
import {
  vendorFilesSchema,
  vendorRegisterFieldsSchema,
  vendorStatusSchema,
} from "@/lib/validations/vendor";
import { createVendorAccount, VendorError } from "@/lib/vendors";
import { VendorStatus } from "@/lib/generated/prisma/client";

export const runtime = "nodejs";

/**
 * @swagger
 * /api/vendors:
 *   get:
 *     summary: List vendors
 *     description: Super admin only. Returns all vendor accounts.
 *     tags: [Vendors]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: List of vendors }
 *       401: { description: Missing or invalid token }
 *       403: { description: Caller is not a super admin }
 *   post:
 *     summary: Create a vendor account (super admin)
 *     description: >
 *       Super admin creates a vendor on a business's behalf. Same fields and
 *       file uploads as self-registration, plus an optional `status`
 *       (PENDING/ACTIVE/SUSPENDED/REJECTED, defaults to ACTIVE) that the
 *       public self-register endpoint can never set.
 *     tags: [Vendors]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/VendorRegisterRequest'
 *     responses:
 *       201: { description: Vendor account created (status ACTIVE) }
 *       400: { description: Validation error }
 *       401: { description: Missing or invalid token }
 *       403: { description: Caller is not a super admin }
 *       409: { description: An account with this email already exists }
 */
export async function GET(request: Request) {
  try {
    await requireRole(request, ["SUPER_ADMIN"]);
  } catch (error) {
    if (error instanceof AuthError) {
      return Response.json({ message: error.message }, { status: error.status });
    }
    throw error;
  }

  const vendors = await prisma.vendor.findMany({
    include: {
      documents: true,
      user: { select: { id: true, name: true, email: true, isActive: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return Response.json({ vendors });
}

export async function POST(request: Request) {
  let adminId: string;

  try {
    const auth = await requireRole(request, ["SUPER_ADMIN"]);
    adminId = auth.sub;
  } catch (error) {
    if (error instanceof AuthError) {
      return Response.json({ message: error.message }, { status: error.status });
    }
    throw error;
  }

  const formData = await request.formData().catch(() => null);

  if (!formData) {
    return Response.json({ message: "Expected multipart/form-data." }, { status: 400 });
  }

  const { fields, files } = splitFormData(formData);

  const fieldsResult = vendorRegisterFieldsSchema.safeParse(fields);
  const filesResult = vendorFilesSchema.safeParse(files);
  const statusResult = vendorStatusSchema.optional().safeParse(fields.status || undefined);

  if (!fieldsResult.success || !filesResult.success || !statusResult.success) {
    return Response.json(
      {
        message: "Validation failed.",
        errors: {
          ...(fieldsResult.success ? {} : fieldsResult.error.flatten().fieldErrors),
          ...(filesResult.success ? {} : filesResult.error.flatten().fieldErrors),
          ...(statusResult.success ? {} : { status: statusResult.error.flatten().formErrors }),
        },
      },
      { status: 400 },
    );
  }

  const { name, email, password, ...business } = fieldsResult.data;

  try {
    const { user, vendor } = await createVendorAccount({
      name,
      email,
      password,
      business,
      files: filesResult.data,
      status: statusResult.data ?? VendorStatus.ACTIVE,
      createdById: adminId,
    });

    return Response.json(
      {
        user: { id: user.id, name: user.name, email: user.email, role: "VENDOR" },
        vendor,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof VendorError) {
      return Response.json({ message: error.message }, { status: error.status });
    }
    throw error;
  }
}
