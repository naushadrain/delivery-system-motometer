import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailsPage } from "@/components/vendor/pages/product-details-page";
import prisma from "@/lib/dbconnect";
import { requireVendorId } from "@/lib/vendor-portal-session";

export const metadata: Metadata = { title: "Product Details" };

export default async function Page({ params }: PageProps<"/vendor/products/[id]">) {
    const { id } = await params;
    const vendorId = await requireVendorId();
    const product = await prisma.product.findUnique({
        where: { id, vendorId },
        select: { id: true, name: true, sku: true, category: true, description: true, price: true, discountPrice: true,
            status: true, stock: true, lowStockAlert: true, createdAt: true, productType: true, vendorProductType: { select: { name: true } } },
    });
    if (!product) notFound();
    const [sales] = await prisma.$queryRaw<{ totalSold: number; totalOrders: number; revenue: number }[]>`
        select coalesce(sum(i.quantity), 0)::float8 as "totalSold",
               count(distinct i.order_id)::int as "totalOrders", coalesce(sum(i.line_total), 0)::float8 as revenue
        from vendor_order_items i join vendor_orders o on o.id = i.order_id
        where o.vendor_id = ${vendorId} and o.status and o.payment_status = 'PAID' and o.order_status <> 'CANCELLED'
          and i.status and i.product_reference = ${product.id}
    `;
    return <ProductDetailsPage product={{ ...product, ...sales }} />;
}
