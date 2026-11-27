import { AuthError, requireRole } from "@/lib/auth";
import prisma from "@/lib/dbconnect";

import { saveVendorProduct } from "@/lib/vendor-product-write";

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
    select: { id: true, name: true, sku: true, category: true, productType: true, vendorProductType: { select: { name: true } }, price: true, stock: true, status: true, createdAt: true },
  });
  return Response.json({ products });
}

export function POST(request: Request) {
  return saveVendorProduct(request);
}
