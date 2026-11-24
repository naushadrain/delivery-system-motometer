import prisma from "@/lib/dbconnect";
import { AuthError, requireRole } from "@/lib/auth";
import { splitFormData } from "@/lib/form-data";
import { productFieldsSchema, productImagesSchema } from "@/lib/validations/product";
import { createProduct, ProductError, withProductImageUrls } from "@/lib/products";

export const runtime = "nodejs";

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: List products
 *     description: Super admin only. Optionally filter by vendor.
 *     tags: [Products]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: vendorId
 *         schema: { type: string }
 *         required: false
 *       - in: query
 *         name: excludeId
 *         schema: { type: string }
 *         required: false
 *         description: Exclude a specific product (used for "more from this vendor" lists).
 *     responses:
 *       200: { description: List of products }
 *       401: { description: Missing or invalid token }
 *       403: { description: Caller is not a super admin }
 *   post:
 *     summary: Create a product
 *     description: Super admin only. Lists a product on behalf of a vendor.
 *     tags: [Products]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [vendorId, name, category, price, stock]
 *             properties:
 *               vendorId: { type: string }
 *               name: { type: string }
 *               category: { type: string }
 *               sku: { type: string }
 *               brand: { type: string }
 *               unit: { type: string }
 *               description: { type: string }
 *               price: { type: integer }
 *               discountPrice: { type: integer }
 *               taxRate: { type: number }
 *               stock: { type: integer }
 *               lowStockAlert: { type: integer }
 *               minOrderQuantity: { type: integer }
 *               maxOrderQuantity: { type: integer }
 *               weightKg: { type: number }
 *               prepTimeMinutes: { type: integer }
 *               status: { type: string, enum: [ACTIVE, LOW_STOCK, OUT_OF_STOCK] }
 *               publishToStorefront: { type: boolean }
 *               allowCashOnDelivery: { type: boolean }
 *               featureOnHome: { type: boolean }
 *               fragile: { type: boolean }
 *               image: { type: string, format: binary }
 *               galleryImage: { type: string, format: binary }
 *     responses:
 *       201: { description: Product created }
 *       400: { description: Validation error }
 *       401: { description: Missing or invalid token }
 *       403: { description: Caller is not a super admin }
 *       404: { description: Vendor not found }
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

  const url = new URL(request.url);
  const vendorId = url.searchParams.get("vendorId") ?? undefined;
  const excludeId = url.searchParams.get("excludeId") ?? undefined;

  const products = await prisma.product.findMany({
    where: {
      vendorId: vendorId || undefined,
      id: excludeId ? { not: excludeId } : undefined,
    },
    include: { vendor: { select: { id: true, businessName: true, city: true, district: true } } },
    orderBy: { createdAt: "desc" },
  });

  return Response.json({ products: await Promise.all(products.map(withProductImageUrls)) });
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

  const fieldsResult = productFieldsSchema.safeParse(fields);
  const imagesResult = productImagesSchema.safeParse(files);

  if (!fieldsResult.success || !imagesResult.success) {
    return Response.json(
      {
        message: "Validation failed.",
        errors: {
          ...(fieldsResult.success ? {} : fieldsResult.error.flatten().fieldErrors),
          ...(imagesResult.success ? {} : imagesResult.error.flatten().fieldErrors),
        },
      },
      { status: 400 },
    );
  }

  try {
    const product = await createProduct({
      fields: fieldsResult.data,
      images: imagesResult.data,
      createdById: adminId,
    });

    return Response.json({ product: await withProductImageUrls(product) }, { status: 201 });
  } catch (error) {
    if (error instanceof ProductError) {
      return Response.json({ message: error.message }, { status: error.status });
    }
    throw error;
  }
}
