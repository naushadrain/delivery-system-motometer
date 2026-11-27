import prisma from "@/lib/dbconnect";
import { AuthError, requireRole } from "@/lib/auth";
import { productEditSchema } from "@/lib/validations/product";
import { withProductImageUrls } from "@/lib/products";

export const runtime = "nodejs";

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Get one product
 *     tags: [Products]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: The product }
 *       401: { description: Missing or invalid token }
 *       403: { description: Caller is not a super admin }
 *       404: { description: Product not found }
 *   patch:
 *     summary: Edit a product's core fields
 *     description: Super admin only. Updates name, category, price, discount price, stock and status.
 *     tags: [Products]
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
 *             required: [name, category, price, stock, status]
 *             properties:
 *               name: { type: string }
 *               category: { type: string }
 *               price: { type: integer }
 *               discountPrice: { type: integer }
 *               stock: { type: integer }
 *               status: { type: string, enum: [ACTIVE, LOW_STOCK, OUT_OF_STOCK] }
 *     responses:
 *       200: { description: Updated product }
 *       400: { description: Validation error }
 *       401: { description: Missing or invalid token }
 *       403: { description: Caller is not a super admin }
 *       404: { description: Product not found }
 *   delete:
 *     summary: Delete a product
 *     tags: [Products]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204: { description: Deleted }
 *       401: { description: Missing or invalid token }
 *       403: { description: Caller is not a super admin }
 *       404: { description: Product not found }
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

  const product = await prisma.product.findUnique({
    where: { id },
    include: { vendor: { select: { id: true, businessName: true, ownerName: true, phone: true, city: true, district: true, status: true } } },
  });

  if (!product) {
    return Response.json({ message: "Product not found." }, { status: 404 });
  }

  return Response.json({ product: await withProductImageUrls(product) });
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

  const result = productEditSchema.safeParse(body ?? {});
  if (!result.success) {
    return Response.json(
      { message: "Validation failed.", errors: result.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return Response.json({ message: "Product not found." }, { status: 404 });
  }

  const product = await prisma.product.update({
    where: { id },
    data: {
      ...result.data,
      ...(result.data.category !== existing.category ? { vendorProductCategoryId: null } : {}),
    },
    include: { vendor: { select: { id: true, businessName: true, city: true, district: true } } },
  });

  return Response.json({ product: await withProductImageUrls(product) });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(request, ["SUPER_ADMIN"]);
  } catch (error) {
    if (error instanceof AuthError) {
      return Response.json({ message: error.message }, { status: error.status });
    }
    throw error;
  }

  const { id } = await params;

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return Response.json({ message: "Product not found." }, { status: 404 });
  }

  await prisma.product.delete({ where: { id } });

  return new Response(null, { status: 204 });
}
