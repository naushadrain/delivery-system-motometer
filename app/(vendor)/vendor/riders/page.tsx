import { Suspense } from "react";
import { PageTitle } from "@/components/vendor/ui/page-title";
import { SectionLoading } from "@/components/vendor/ui/section-loading";
import type { Metadata } from "next";

import { RidersPage } from "@/components/vendor/pages/riders-page";
import { ALL_STATUSES, readParam } from "@/lib/vendor-filters";
import { getVendorRiders } from "@/lib/vendor-fleet";
import { requireVendorId } from "@/lib/vendor-portal-session";

export const metadata: Metadata = { title: "Riders" };

async function Content({ searchParams }: Pick<PageProps<"/vendor/riders">, "searchParams">) {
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

export default function Page({ searchParams }: PageProps<"/vendor/riders">) {
    return <>
        <PageTitle title="Riders" description="Riders linked to your store and deliveries they completed for you." />
        <Suspense fallback={<SectionLoading label="Loading riders" />}><Content searchParams={searchParams} /></Suspense>
    </>;
}
