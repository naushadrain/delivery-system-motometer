import { Suspense } from "react";
import { PageTitle } from "@/components/vendor/ui/page-title";
import { SectionLoading } from "@/components/vendor/ui/section-loading";
import type { Metadata } from "next";

import VehiclesPage from "@/components/vendor/pages/vehicles-page";
import { ALL_STATUSES, readParam } from "@/lib/vendor-filters";
import { getVendorVehicles } from "@/lib/vendor-fleet";
import { requireVendorId } from "@/lib/vendor-portal-session";

export const metadata: Metadata = { title: "Vehicles" };

async function Content({
    searchParams,
}: Pick<PageProps<"/vendor/vehicles">, "searchParams">) {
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

export default function Page({ searchParams }: PageProps<"/vendor/vehicles">) {
    return <>
        <PageTitle title="Vehicles" description="Vehicles linked to your store and their current availability." />
        <Suspense fallback={<SectionLoading label="Loading vehicles" />}><Content searchParams={searchParams} /></Suspense>
    </>;
}
