import { saveVendorProduct } from "@/lib/vendor-product-write";

export const runtime = "nodejs";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return saveVendorProduct(request, id);
}
