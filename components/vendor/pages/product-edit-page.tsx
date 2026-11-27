import { notFound, redirect } from "next/navigation";
import prisma from "@/lib/dbconnect";
import { getVendorPortalSession } from "@/lib/vendor-portal-session";
import { ProductForm } from "./product-form";

export async function ProductEditPage({ id }: { id: string }) {
    const auth = await getVendorPortalSession();
    if (auth?.role !== "VENDOR") redirect("/login");

    const product = await prisma.product.findUnique({
        where: { id, vendor: { userId: auth.sub, status: "ACTIVE" } },
        select: {
            id: true, name: true, category: true, productType: true,
            vendorProductTypeId: true, vendorProductCategoryId: true,
            sku: true, brand: true, unit: true, stock: true, lowStockAlert: true,
            weightKg: true, prepTimeMinutes: true, price: true, discountPrice: true,
            taxRate: true, minOrderQuantity: true, maxOrderQuantity: true, description: true,
            fragile: true, publishToStorefront: true, allowCashOnDelivery: true,
            vendor: {
                select: {
                    productTypes: { select: { id: true, name: true, mode: true }, orderBy: { name: "asc" } },
                    productCategories: { select: { id: true, name: true }, orderBy: { name: "asc" } },
                },
            },
        },
    });
    if (!product) notFound();

    const { vendor, ...fields } = product;
    return <ProductForm key={id} product={fields} savedOptions={{ types: vendor.productTypes, categories: vendor.productCategories }} />;
}
