import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageTitle } from "@/components/vendor/ui/page-title";
import { SectionLoading } from "@/components/vendor/ui/section-loading";
import type { Metadata } from "next";

import { DeliveriesPage } from "@/components/vendor/pages/deliveries-page";
import { ALL_STATUSES, readParam } from "@/lib/vendor-filters";
import { getVendorDeliveries, requireDeliveryVendorId } from "@/lib/vendor-deliveries";

export const metadata: Metadata = { title: "Deliveries" };

async function DeliveriesContent({
    searchParams,
}: Pick<PageProps<"/vendor/deliveries">, "searchParams">) {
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

export default function Page({ searchParams }: PageProps<"/vendor/deliveries">) {
    return <>
        <PageTitle title="Deliveries" description="View and manage orders that require delivery."
            action={<Button render={<Link href="/vendor/orders/create" />}><Plus />Create delivery order</Button>} />
        <Suspense fallback={<SectionLoading label="Loading deliveries table" />}><DeliveriesContent searchParams={searchParams} /></Suspense>
    </>;
}
