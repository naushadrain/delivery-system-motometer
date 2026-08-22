import type { Metadata } from "next";

import { ProductEditPage } from "@/components/vendor/pages";
import { getProductById } from "@/lib/vendor-data";

export async function generateMetadata({
    params,
}: PageProps<"/vendor/products/[id]/edit">): Promise<Metadata> {
    const { id } = await params;
    return { title: `Edit ${getProductById(id).name}` };
}

export default async function Page({
    params,
}: PageProps<"/vendor/products/[id]/edit">) {
    const { id } = await params;
    return <ProductEditPage id={id} />;
}
