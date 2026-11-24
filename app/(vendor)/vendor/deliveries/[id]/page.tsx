import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DeliveryDetailsPage } from "@/components/vendor/pages/delivery-details-page";
import { getVendorDeliveries, requireDeliveryVendorId } from "@/lib/vendor-deliveries";

export async function generateMetadata({
    params,
}: PageProps<"/vendor/deliveries/[id]">): Promise<Metadata> {
    const { id } = await params;
    return { title: `Delivery ${id}` };
}

export default async function Page({
    params,
}: PageProps<"/vendor/deliveries/[id]">) {
    const [{ id }, vendorId] = await Promise.all([params, requireDeliveryVendorId()]);
    const [delivery] = await getVendorDeliveries(vendorId, id);
    if (!delivery) notFound();

    return <DeliveryDetailsPage delivery={delivery} />;
}
