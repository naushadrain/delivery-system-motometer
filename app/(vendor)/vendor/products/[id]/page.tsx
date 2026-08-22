import type { Metadata } from "next";

import { ProductDetailsPage } from "@/components/vendor/pages";
import { getProductById } from "@/lib/vendor-data";

export async function generateMetadata({
    params,
}: PageProps<"/vendor/products/[id]">): Promise<Metadata> {
    const { id } = await params;
    return { title: getProductById(id).name };
}

export default async function Page({ params }: PageProps<"/vendor/products/[id]">) {
    const { id } = await params;
    return <ProductDetailsPage id={id} />;
}
