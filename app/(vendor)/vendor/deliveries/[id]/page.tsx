import type { Metadata } from "next";

import { DeliveryDetailsPage } from "@/components/vendor/pages";
import { getDeliveryById } from "@/lib/vendor-data";

export async function generateMetadata({
    params,
}: PageProps<"/vendor/deliveries/[id]">): Promise<Metadata> {
    const { id } = await params;
    return { title: `Delivery ${getDeliveryById(id).id}` };
}

export default async function Page({
    params,
}: PageProps<"/vendor/deliveries/[id]">) {
    const { id } = await params;
    return <DeliveryDetailsPage id={id} />;
}
