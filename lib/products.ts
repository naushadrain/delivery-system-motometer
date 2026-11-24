import prisma from "@/lib/dbconnect";
import { deleteWasabiFile, uploadWasabiFile, wasabiFileReadUrl } from "@/lib/wasabi";
import type { ProductFields, ProductImages } from "@/lib/validations/product";

export class ProductError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function withProductImageUrls<Product extends {
  imageUrl: string | null;
  imagePublicId: string | null;
  galleryImageUrl: string | null;
  galleryImagePublicId: string | null;
}>(product: Product) {
  const [imageUrl, galleryImageUrl] = await Promise.all([
    wasabiFileReadUrl(product.imageUrl, product.imagePublicId),
    wasabiFileReadUrl(product.galleryImageUrl, product.galleryImagePublicId),
  ]);
  return { ...product, imageUrl, galleryImageUrl };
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

  const uploadedKeys: string[] = [];
  try {
    const primary = params.images.image ? await uploadWasabiFile(params.images.image, "products") : null;
    if (primary) uploadedKeys.push(primary.publicId);
    const gallery = params.images.galleryImage ? await uploadWasabiFile(params.images.galleryImage, "products") : null;
    if (gallery) uploadedKeys.push(gallery.publicId);

    const { vendorId, ...rest } = params.fields;
    return await prisma.product.create({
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
  } catch (error) {
    const cleanup = await Promise.allSettled(uploadedKeys.map(deleteWasabiFile));
    for (const result of cleanup) {
      if (result.status === "rejected") console.error("Wasabi upload cleanup failed:", result.reason);
    }
    throw error;
  }
}
