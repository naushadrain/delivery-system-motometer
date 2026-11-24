import type { NextRequest } from "next/server";
import { splitFormData } from "@/lib/form-data";
import {
  vendorFilesSchema,
  vendorRegisterFieldsSchema,
} from "@/lib/validations/vendor";
import { createVendorAccount, VendorError } from "@/lib/vendors";
import { Prisma, VendorStatus } from "@/lib/generated/prisma/client";
import { registrationRetryAfter, vendorRegistrationDevice } from "@/lib/vendor-registration-limit";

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
 *       uploaded to Wasabi. The vendor account is created with status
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
 *         description: Vendor account created and awaiting approval
 *       400:
 *         description: Validation error (invalid/missing fields or files)
 *       409:
 *         description: An account with this email already exists
 *       429:
 *         description: This device reached five registration attempts in 24 hours
 *       500:
 *         description: Registration failed on the server
 *       503:
 *         description: Registration database is unavailable
 */
export async function POST(request: NextRequest) {
  const device = vendorRegistrationDevice(request);
  try {
    const retryAfter = await registrationRetryAfter(device.id);
    if (retryAfter > 0) {
      return device.json({
        code: "VENDOR_REGISTRATION_RATE_LIMITED",
        message: "This device has reached the limit of 5 registration attempts in 24 hours.",
        retryAfter,
      }, {
        status: 429,
        headers: { "Retry-After": String(retryAfter) },
      });
    }
  } catch (error) {
    console.error("Vendor registration rate limit check failed:", error);
    return device.json({
      message: "Registration is temporarily unavailable. Please try again shortly.",
    }, { status: 503 });
  }

  const formData = await request.formData().catch(() => null);

  if (!formData) {
    return device.json({ message: "Expected multipart/form-data." }, { status: 400 });
  }

  const { fields, files } = splitFormData(formData);

  const fieldsResult = vendorRegisterFieldsSchema.safeParse(fields);
  const filesResult = vendorFilesSchema.safeParse(files);

  if (!fieldsResult.success || !filesResult.success) {
    return device.json(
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
    const { vendor } = await createVendorAccount({
      name,
      email,
      password,
      business,
      files: filesResult.data,
      status: VendorStatus.PENDING,
    });

    const uploads = {
      logoUrl: vendor.logoUrl,
      documents: vendor.documents.map(({ type, url }) => ({ type, url })),
    };

    return device.json({
      uploads,
      message: "Your registration is awaiting super-admin approval. You can sign in once it’s approved.",
    }, { status: 201 });
  } catch (error) {
    if (error instanceof VendorError) {
      return device.json({ message: error.message }, { status: error.status });
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return device.json({
        code: "ACCOUNT_EXISTS",
        message: "An account with this email already exists.",
      }, { status: 409 });
    }

    console.error("Vendor registration failed:", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError && ["P2021", "P2022"].includes(error.code)) {
      return device.json({
        code: "REGISTRATION_DATABASE_SCHEMA_OUTDATED",
        message: "Registration is unavailable because the database migrations are incomplete.",
      }, { status: 503 });
    }

    return device.json({
      code: "VENDOR_REGISTRATION_FAILED",
      message: "We couldn’t complete your registration. Please try again shortly.",
    }, { status: 500 });
  }
}
