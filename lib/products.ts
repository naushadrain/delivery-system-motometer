import prisma from "@/lib/dbconnect";
import { uploadBufferToCloudinary } from "@/lib/cloudinary";
import type { ProductFields, ProductImages } from "@/lib/validations/product";

export class ProductError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

async function fileToBuffer(file: File): Promise<Buffer> {
  return Buffer.from(await file.arrayBuffer());
}

export async function createProduct(params: {
  fields: ProductFields;
  images: ProductImages;
  createdById: string;
}) {
  const vendor = await prisma.vendor.findUnique({ where: { id: params.fields.vendorId } });
  if (!vendor) {
    throw new ProductError("Selected vendor does not exist.", 404);
  }

  const primary = params.images.image
    ? await uploadBufferToCloudinary(await fileToBuffer(params.images.image), "products")
    : null;

  const gallery = params.images.galleryImage
    ? await uploadBufferToCloudinary(await fileToBuffer(params.images.galleryImage), "products")
    : null;

  const { vendorId, ...rest } = params.fields;

  return prisma.product.create({
    data: {
      ...rest,
      vendorId,
      imageUrl: primary?.url,
      imagePublicId: primary?.publicId,
      galleryImageUrl: gallery?.url,
      galleryImagePublicId: gallery?.publicId,
      createdById: params.createdById,
    },
    include: { vendor: { select: { id: true, businessName: true, city: true, district: true } } },
  });
}
