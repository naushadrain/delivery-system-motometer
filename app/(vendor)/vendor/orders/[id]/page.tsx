import type { Metadata } from "next";

import { OrderDetailsPage } from "@/components/vendor/pages";
import { getOrderById } from "@/lib/vendor-data";

export async function generateMetadata({
    params,
}: PageProps<"/vendor/orders/[id]">): Promise<Metadata> {
    const { id } = await params;
    return { title: `Order ${getOrderById(id).id}` };
}

export default async function Page({ params }: PageProps<"/vendor/orders/[id]">) {
    const { id } = await params;
    return <OrderDetailsPage id={id} />;
}
