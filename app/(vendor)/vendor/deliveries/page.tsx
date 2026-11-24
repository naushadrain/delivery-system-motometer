import type { Metadata } from "next";

import { DeliveriesPage } from "@/components/vendor/pages/deliveries-page";
import { ALL_STATUSES, readParam } from "@/lib/vendor-filters";
import { getVendorDeliveries, requireDeliveryVendorId } from "@/lib/vendor-deliveries";

export const metadata: Metadata = { title: "Deliveries" };

export default async function Page({
    searchParams,
}: PageProps<"/vendor/deliveries">) {
    const [filters, vendorId] = await Promise.all([searchParams, requireDeliveryVendorId()]);
    const query = readParam(filters.q);
    const status = readParam(filters.status, ALL_STATUSES);
    const deliveries = await getVendorDeliveries(vendorId).catch((error) => {
        console.error("Could not load vendor deliveries:", error);
        return null;
    });

    return (
        <DeliveriesPage
            key={JSON.stringify([vendorId, query, status])}
            deliveries={deliveries}
            initialQuery={query}
            initialStatus={status}
        />
    );
}
