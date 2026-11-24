import { AuthError, requireRole } from "@/lib/auth";
import prisma from "@/lib/dbconnect";
import { splitFormData } from "@/lib/form-data";
import { createProduct, ProductError, withProductImageUrls } from "@/lib/products";
import { productFieldsSchema, productImagesSchema } from "@/lib/validations/product";

export const runtime = "nodejs";

/** Returns only the signed-in vendor's inventory for live client refreshes. */
export async function GET(request: Request) {
  let userId: string;
  try {
    userId = (await requireRole(request, ["VENDOR"])).sub;
  } catch (error) {
    if (error instanceof AuthError) return Response.json({ message: error.message }, { status: error.status });
    throw error;
  }

  const vendor = await prisma.vendor.findUnique({ where: { userId }, select: { id: true, status: true } });
  if (!vendor || vendor.status !== "ACTIVE") return Response.json({ message: "Your vendor account is not active." }, { status: 403 });

  const products = await prisma.product.findMany({
    where: { vendorId: vendor.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, sku: true, category: true, productType: true, price: true, stock: true, status: true, createdAt: true },
  });
  return Response.json({ products });
}

/** Creates a product for the signed-in vendor only; vendorId is never client-controlled. */
export async function POST(request: Request) {
  let userId: string;
  try {
    userId = (await requireRole(request, ["VENDOR"])).sub;
  } catch (error) {
    if (error instanceof AuthError) return Response.json({ message: error.message }, { status: error.status });
    throw error;
  }

  const vendor = await prisma.vendor.findUnique({ where: { userId }, select: { id: true, status: true } });
  if (!vendor || vendor.status !== "ACTIVE") {
    return Response.json({ message: "Your vendor account is not active." }, { status: 403 });
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) return Response.json({ message: "Expected multipart/form-data." }, { status: 400 });

  const { fields, files } = splitFormData(formData);
  const isCustomerProvided = fields.productType === "CUSTOMER_PROVIDED";
  // Customer-provided items are inventory records only: they are never listed
  // for sale and have no sale price, regardless of values posted by the browser.
  const fieldsResult = productFieldsSchema.safeParse({
    ...fields,
    vendorId: vendor.id,
    ...(isCustomerProvided ? {
      price: "0",
      discountPrice: "",
      publishToStorefront: false,
      allowCashOnDelivery: false,
      status: "OUT_OF_STOCK",
    } : {}),
  });
  const imagesResult = productImagesSchema.safeParse(files);
  if (!fieldsResult.success || !imagesResult.success) {
    return Response.json({
      message: "Please correct the highlighted product details.",
      errors: {
        ...(fieldsResult.success ? {} : fieldsResult.error.flatten().fieldErrors),
        ...(imagesResult.success ? {} : imagesResult.error.flatten().fieldErrors),
      },
    }, { status: 400 });
  }

  try {
    const product = await createProduct({ fields: fieldsResult.data, images: imagesResult.data, createdById: userId });
    return Response.json({ product: await withProductImageUrls(product) }, { status: 201 });
  } catch (error) {
    if (error instanceof ProductError) return Response.json({ message: error.message }, { status: error.status });
    console.error("Unable to create vendor product:", error);
    return Response.json({ message: "Unable to save the product. Please try again." }, { status: 500 });
  }
}
