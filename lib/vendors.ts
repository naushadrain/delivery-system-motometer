import prisma from "@/lib/dbconnect";
import { hashPassword } from "@/lib/auth";
import { deleteWasabiFile, uploadWasabiFile } from "@/lib/wasabi";
import type { VendorBusinessFields, VendorFiles } from "@/lib/validations/vendor";
import { VendorStatus } from "@/lib/generated/prisma/client";

export class VendorError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

const DOCUMENT_UPLOADS: Array<{ key: keyof VendorFiles; type: string }> = [
  { key: "panDocument", type: "PAN_VAT" },
  { key: "registrationDocument", type: "BUSINESS_REGISTRATION" },
  { key: "citizenshipDocument", type: "CITIZENSHIP_ID" },
];

export async function createVendorAccount(params: {
  name: string;
  email: string;
  password: string;
  business: VendorBusinessFields;
  files: VendorFiles;
  status: VendorStatus;
  createdById?: string;
}) {
  const email = params.email.toLowerCase().trim();

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new VendorError("An account with this email already exists.", 409);
  }

  const vendorRole = await prisma.role.findUnique({ where: { name: "VENDOR" } });
  if (!vendorRole) {
    throw new VendorError("VENDOR role is not configured.", 500);
  }

  const passwordHash = await hashPassword(params.password);
  const uploadedKeys: string[] = [];

  try {
    const logo = params.files.logo
      ? await uploadWasabiFile(params.files.logo, "logos")
      : null;
    if (logo) uploadedKeys.push(logo.publicId);

    const documentUploads: Array<{ type: string; url: string; publicId: string }> = [];
    for (const { key, type } of DOCUMENT_UPLOADS) {
      const file = params.files[key];
      if (!file) continue;
      const uploaded = await uploadWasabiFile(file, "documents");
      uploadedKeys.push(uploaded.publicId);
      documentUploads.push({ type, url: uploaded.url, publicId: uploaded.publicId });
    }

    return await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: params.name.trim(),
          email,
          password: passwordHash,
          roleId: vendorRole.id,
          phone: params.business.phone,
        },
      });

      const vendor = await tx.vendor.create({
        data: {
          userId: user.id,
          businessName: params.business.businessName,
          ownerName: params.business.ownerName,
          phone: params.business.phone,
          address: params.business.address,
          city: params.business.city,
          district: params.business.district,
          panVatNumber: params.business.panVatNumber,
          businessRegistrationNo: params.business.businessRegistrationNo,
          storeName: params.business.storeName,
          storeAddress: params.business.storeAddress,
          openingTime: params.business.openingTime,
          closingTime: params.business.closingTime,
          status: params.status,
          logoUrl: logo?.url,
          logoPublicId: logo?.publicId,
          createdById: params.createdById,
          documents: documentUploads.length
            ? { createMany: { data: documentUploads } }
            : undefined,
        },
        include: { documents: true },
      });

      return { user, vendor };
    });
  } catch (error) {
    const cleanup = await Promise.allSettled(uploadedKeys.map(deleteWasabiFile));
    for (const result of cleanup) {
      if (result.status === "rejected") console.error("Wasabi upload cleanup failed:", result.reason);
    }
    throw error;
  }
}
