import type { Metadata } from "next";

import VehiclesPage from "@/components/vendor/pages/vehicles-page";
import { ALL_STATUSES, readParam } from "@/lib/vendor-filters";
import { getVendorVehicles } from "@/lib/vendor-fleet";
import { requireVendorId } from "@/lib/vendor-portal-session";

export const metadata: Metadata = { title: "Vehicles" };

export default async function Page({
    searchParams,
}: PageProps<"/vendor/vehicles">) {
    const filters = await searchParams;
    const vehicles = await getVendorVehicles(await requireVendorId());

    return (
        <VehiclesPage
            vehicles={vehicles}
            query={readParam(filters.q)}
            status={readParam(filters.status, ALL_STATUSES)}
        />
    );
}
