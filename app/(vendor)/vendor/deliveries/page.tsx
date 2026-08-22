import type { Metadata } from "next";

import { DeliveriesPage } from "@/components/vendor/pages";
import { ALL_STATUSES, readParam } from "@/lib/vendor-filters";

export const metadata: Metadata = { title: "Deliveries" };

export default async function Page({
    searchParams,
}: PageProps<"/vendor/deliveries">) {
    const filters = await searchParams;

    return (
        <DeliveriesPage
            query={readParam(filters.q)}
            status={readParam(filters.status, ALL_STATUSES)}
        />
    );
}
