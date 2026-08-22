import type { Metadata } from "next";

import { VehiclesPage } from "@/components/vendor/pages";
import { ALL_STATUSES, readParam } from "@/lib/vendor-filters";

export const metadata: Metadata = { title: "Vehicles" };

export default async function Page({
    searchParams,
}: PageProps<"/vendor/vehicles">) {
    const filters = await searchParams;

    return (
        <VehiclesPage
            query={readParam(filters.q)}
            status={readParam(filters.status, ALL_STATUSES)}
        />
    );
}
