import type { Metadata } from "next";

import { RidersPage } from "@/components/vendor/pages/riders-page";
import { ALL_STATUSES, readParam } from "@/lib/vendor-filters";
import { getVendorRiders } from "@/lib/vendor-fleet";
import { requireVendorId } from "@/lib/vendor-portal-session";

export const metadata: Metadata = { title: "Riders" };

export default async function Page({ searchParams }: PageProps<"/vendor/riders">) {
    const filters = await searchParams;
    const riders = await getVendorRiders(await requireVendorId());

    return (
        <RidersPage
            riders={riders}
            query={readParam(filters.q)}
            status={readParam(filters.status, ALL_STATUSES)}
        />
    );
}
