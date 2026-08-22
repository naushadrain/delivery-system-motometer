import { NextResponse } from "next/server";
import { signAuthToken } from "@/lib/auth";
import { setAuthCookie } from "@/lib/auth-cookie";
import { splitFormData } from "@/lib/form-data";
import {
  vendorFilesSchema,
  vendorRegisterFieldsSchema,
} from "@/lib/validations/vendor";
import { createVendorAccount, VendorError } from "@/lib/vendors";
import { VendorStatus } from "@/lib/generated/prisma/client";
import type { RoleName } from "@/lib/roles";

export const runtime = "nodejs";

/**
 * @swagger
 * /api/vendors/register:
 *   post:
 *     summary: Self-register a new vendor account
 *     description: >
 *       Public endpoint for a business to register itself as a vendor.
 *       Accepts multipart/form-data with business fields plus an optional
 *       logo image and optional identity/registration documents, which are
 *       uploaded to Cloudinary. The vendor account is created with status
 *       PENDING until reviewed by a super admin.
 *     tags: [Vendors]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [name, email, password, businessName, ownerName, phone, address, city, district, storeName, storeAddress]
 *             properties:
 *               name: { type: string, description: "Account holder's full name" }
 *               email: { type: string, format: email }
 *               password: { type: string, format: password, minLength: 8 }
 *               businessName: { type: string }
 *               ownerName: { type: string }
 *               phone: { type: string, example: "9812345678" }
 *               address: { type: string }
 *               city: { type: string }
 *               district: { type: string }
 *               panVatNumber: { type: string }
 *               businessRegistrationNo: { type: string }
 *               storeName: { type: string }
 *               storeAddress: { type: string }
 *               openingTime: { type: string, example: "09:00" }
 *               closingTime: { type: string, example: "20:00" }
 *               logo: { type: string, format: binary, description: "PNG/JPEG/WEBP, max 2MB" }
 *               panDocument: { type: string, format: binary, description: "PNG/JPEG/WEBP/PDF, max 5MB" }
 *               registrationDocument: { type: string, format: binary, description: "PNG/JPEG/WEBP/PDF, max 5MB" }
 *               citizenshipDocument: { type: string, format: binary, description: "PNG/JPEG/WEBP/PDF, max 5MB" }
 *     responses:
 *       201:
 *         description: Vendor account created (status PENDING)
 *       400:
 *         description: Validation error (invalid/missing fields or files)
 *       409:
 *         description: An account with this email already exists
 */
export async function POST(request: Request) {
  const formData = await request.formData().catch(() => null);

  if (!formData) {
    return Response.json({ message: "Expected multipart/form-data." }, { status: 400 });
  }

  const { fields, files } = splitFormData(formData);

  const fieldsResult = vendorRegisterFieldsSchema.safeParse(fields);
  const filesResult = vendorFilesSchema.safeParse(files);

  if (!fieldsResult.success || !filesResult.success) {
    return Response.json(
      {
        message: "Validation failed.",
        errors: {
          ...(fieldsResult.success ? {} : fieldsResult.error.flatten().fieldErrors),
          ...(filesResult.success ? {} : filesResult.error.flatten().fieldErrors),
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
      status: VendorStatus.PENDING,
    });

    const token = await signAuthToken({ sub: user.id, email: user.email, role: "VENDOR" as RoleName });

    const response = NextResponse.json(
      {
        token,
        user: { id: user.id, name: user.name, email: user.email, role: "VENDOR" },
        vendor,
      },
      { status: 201 },
    );

    return setAuthCookie(response, token);
  } catch (error) {
    if (error instanceof VendorError) {
      return Response.json({ message: error.message }, { status: error.status });
    }
    throw error;
  }
}
