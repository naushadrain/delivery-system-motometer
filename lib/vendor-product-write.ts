import "server-only";

import { AuthError, requireRole } from "@/lib/auth";
import prisma from "@/lib/dbconnect";
import { splitFormData } from "@/lib/form-data";
import { vendorProductFieldsSchema } from "@/lib/validations/product";
import { productOptionEditSelection, productOptionSelection } from "@/lib/validations/product-options";
import { lockActiveVendor } from "@/lib/vendor-settings";

/** Saves a product for the signed-in vendor using their catalog options. */
export async function saveVendorProduct(request: Request, id?: string) {
  try {
    const auth = await requireRole(request, ["VENDOR"]);
    const formData = await request.formData().catch(() => null);
    if (!formData) return Response.json({ message: "Expected product form data." }, { status: 400 });

    const { fields, files } = splitFormData(formData);
    if (Object.keys(files).length) return Response.json({ message: "Remove the files from the product form and try again." }, { status: 400 });
    const selection = (id ? productOptionEditSelection : productOptionSelection).safeParse(fields);
    if (!selection.success) {
      return Response.json({ message: "Select a product type and category.", errors: selection.error.flatten().fieldErrors }, { status: 400 });
    }

    return await prisma.$transaction(async (tx) => {
      const vendorId = await lockActiveVendor(tx, auth.sub, auth.sessionVersion);
      const existing = id ? await tx.product.findUnique({ where: { id, vendorId } }) : null;
      if (id && !existing) return Response.json({ message: "Product not found." }, { status: 404 });

      const vendorProductTypeId = selection.data.vendorProductTypeId || existing?.vendorProductTypeId || null;
      const vendorProductCategoryId = selection.data.vendorProductCategoryId || existing?.vendorProductCategoryId || null;
      const [type, category] = await Promise.all([
        vendorProductTypeId ? tx.vendorProductType.findUnique({ where: { vendorId_id: { vendorId, id: vendorProductTypeId } }, select: { mode: true } }) : null,
        vendorProductCategoryId ? tx.vendorProductCategory.findUnique({ where: { vendorId_id: { vendorId, id: vendorProductCategoryId } }, select: { name: true } }) : null,
      ]);
      const productType = type?.mode ?? (vendorProductTypeId === null ? existing?.productType : undefined);
      const categoryName = category?.name ?? (vendorProductCategoryId === null ? existing?.category : undefined);
      if (!productType || categoryName === undefined) {
        return Response.json({
          message: "Choose a product type and category from your catalog.",
          errors: {
            ...(!productType && { vendorProductTypeId: ["Select a product type from your catalog."] }),
            ...(categoryName === undefined && { vendorProductCategoryId: ["Select a category from your catalog."] }),
          },
        }, { status: 400 });
      }
      const parsed = vendorProductFieldsSchema.safeParse({ ...fields, productType, category: categoryName });
      if (!parsed.success) {
        return Response.json({ message: "Please correct the highlighted product details.", errors: parsed.error.flatten().fieldErrors }, { status: 400 });
      }
      const productFields = parsed.data;
      const status = productFields.stock === 0 ? "OUT_OF_STOCK" : productFields.stock <= productFields.lowStockAlert ? "LOW_STOCK" : "ACTIVE";
      if (existing) {
        const product = await tx.product.update({
          where: { id: existing.id, vendorId },
          data: {
            ...productFields, vendorProductTypeId, vendorProductCategoryId,
            sku: productFields.sku ?? null,
            brand: productFields.brand ?? null,
            description: productFields.description ?? null,
            discountPrice: productFields.discountPrice ?? null,
            weightKg: productFields.weightKg ?? null,
            ...(productType === "CUSTOMER_PROVIDED" && {
              taxRate: existing.taxRate,
              minOrderQuantity: existing.minOrderQuantity,
              maxOrderQuantity: existing.maxOrderQuantity,
            }),
            status: productFields.stock === existing.stock && productFields.lowStockAlert === existing.lowStockAlert
              ? existing.status : status,
          },
        });
        return Response.json({ product });
      }
      const product = await tx.product.create({
        data: { ...productFields, vendorId, vendorProductTypeId, vendorProductCategoryId, status, createdById: auth.sub },
      });
      return Response.json({ product }, { status: 201 });
    });
  } catch (error) {
    if (error instanceof AuthError) return Response.json({ message: error.message }, { status: error.status });
    console.error("Unable to save vendor product:", error);
    return Response.json({ message: "Unable to save the product. Please try again." }, { status: 500 });
  }
}
