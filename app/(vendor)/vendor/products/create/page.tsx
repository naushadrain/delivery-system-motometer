import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ProductCreatePage } from "@/components/vendor/pages/product-create-page";
import prisma from "@/lib/dbconnect";
import { getVendorPortalSession } from "@/lib/vendor-portal-session";

export const metadata: Metadata = { title: "Add Product" };

export default async function Page() {
    const auth = await getVendorPortalSession();
    if (auth?.role !== "VENDOR") redirect("/login");

    const vendor = await prisma.vendor.findUnique({
        where: { userId: auth.sub, status: "ACTIVE" },
        select: {
            productTypes: { select: { id: true, name: true, mode: true }, orderBy: { name: "asc" } },
            productCategories: { select: { id: true, name: true }, orderBy: { name: "asc" } },
        },
    });
    if (!vendor) redirect("/login");

    return <ProductCreatePage options={{ types: vendor.productTypes, categories: vendor.productCategories }} />;
}
