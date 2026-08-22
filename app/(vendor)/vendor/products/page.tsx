import type { Metadata } from "next";

import { ProductsPage } from "@/components/vendor/pages";
import { ALL_STATUSES, readParam } from "@/lib/vendor-filters";

export const metadata: Metadata = { title: "Products" };

export default async function Page({
    searchParams,
}: PageProps<"/vendor/products">) {
    const filters = await searchParams;

    return (
        <ProductsPage
            query={readParam(filters.q)}
            status={readParam(filters.status, ALL_STATUSES)}
        />
    );
}
