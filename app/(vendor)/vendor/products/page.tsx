import type { Metadata } from "next";
import { ProductsPage } from "@/components/vendor/pages/products-page";
import prisma from "@/lib/dbconnect";
import { ALL_STATUSES, readParam } from "@/lib/vendor-filters";
import { requireVendorId } from "@/lib/vendor-portal-session";

export const metadata: Metadata = { title: "Products" };

export default async function Page({ searchParams }: PageProps<"/vendor/products">) {
    const vendorId = await requireVendorId();
    const filters = await searchParams;
    const products = await prisma.product.findMany({
        where: { vendorId },
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, sku: true, category: true, productType: true, vendorProductType: { select: { name: true } }, price: true, stock: true, status: true, createdAt: true },
    });
    return <ProductsPage query={readParam(filters.q)} status={readParam(filters.status, ALL_STATUSES)}
        products={products.map((product) => ({ ...product, createdAt: product.createdAt.toISOString() }))} />;
}
