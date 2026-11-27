import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { ProductsPage } from "@/components/vendor/pages/products-page";
import { AUTH_COOKIE_NAME } from "@/lib/auth-constants";
import { verifyAuthToken } from "@/lib/auth";
import prisma from "@/lib/dbconnect";
import { ALL_STATUSES, readParam } from "@/lib/vendor-filters";

export const metadata: Metadata = { title: "Products" };

async function getAuthenticatedVendorProducts(token: string) {
    try {
        const auth = await verifyAuthToken(token);
        if (auth.role !== "VENDOR") return null;
        const vendor = await prisma.vendor.findUnique({ where: { userId: auth.sub }, select: { id: true, status: true } });
        if (!vendor || vendor.status !== "ACTIVE") return null;

        const products = await prisma.product.findMany({
            where: { vendorId: vendor.id },
            orderBy: { createdAt: "desc" },
            select: { id: true, name: true, sku: true, category: true, productType: true, vendorProductType: { select: { name: true } }, price: true, stock: true, status: true, createdAt: true },
        });
        return products.map((product) => ({ ...product, createdAt: product.createdAt.toISOString() }));
    } catch {
        return null;
    }
}

export default async function Page({
    searchParams,
}: PageProps<"/vendor/products">) {
    const filters = await searchParams;
    const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
    if (!token) redirect("/login");

    const products = await getAuthenticatedVendorProducts(token);
    if (!products) redirect("/login");

    return <ProductsPage query={readParam(filters.q)} status={readParam(filters.status, ALL_STATUSES)} products={products} />;
}
