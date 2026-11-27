import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductsPage } from "@/components/vendor/pages/products-page";
import { PageTitle } from "@/components/vendor/ui/page-title";
import { SectionLoading } from "@/components/vendor/ui/section-loading";
import prisma from "@/lib/dbconnect";
import { ALL_STATUSES, readParam } from "@/lib/vendor-filters";
import { requireVendorId } from "@/lib/vendor-portal-session";

export const metadata: Metadata = { title: "Products" };

async function ProductsContent({ searchParams }: Pick<PageProps<"/vendor/products">, "searchParams">) {
    const [vendorId, filters] = await Promise.all([requireVendorId(), searchParams]);
    const rawPage = Number(readParam(filters.page));
    const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;
    const products = await prisma.product.findMany({
        where: { vendorId },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: { id: true, name: true, sku: true, category: true, productType: true, vendorProductType: { select: { name: true } }, price: true, stock: true, status: true, createdAt: true },
    });
    return <ProductsPage page={page} query={readParam(filters.q)} status={readParam(filters.status, ALL_STATUSES)}
        products={products.map((product) => ({ ...product, createdAt: product.createdAt.toISOString() }))} />;
}

export default function Page({ searchParams }: PageProps<"/vendor/products">) {
    return <>
        <PageTitle title="Products" description="Manage your store inventory, pricing and availability."
            action={<Button render={<Link href="/vendor/products/create" />}><Plus />Add Product</Button>} />
        <Suspense fallback={<SectionLoading label="Loading products table" />}><ProductsContent searchParams={searchParams} /></Suspense>
    </>;
}
