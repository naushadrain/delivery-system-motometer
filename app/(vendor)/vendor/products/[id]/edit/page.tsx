import type { Metadata } from "next";

import { ProductEditPage } from "@/components/vendor/pages";
export const metadata: Metadata = { title: "Edit Product" };

export default async function Page({
    params,
}: PageProps<"/vendor/products/[id]/edit">) {
    const { id } = await params;
    return <ProductEditPage id={id} />;
}
